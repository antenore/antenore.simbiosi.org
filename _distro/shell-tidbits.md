# Distribution Template: Shell Tidbits

**Source**: 2018-06-16-shell-tidbits.md
**Words**: ~801 | **Code blocks**: multiple | **Tone**: educational, practical
**Original research**: No (collection of shell techniques)

## Core Message

A collection of lesser-known shell tricks: ROT13 with tr, redefining commands with functions (portable awk/sed across SunOS and Linux), testing if a variable is defined (Bash 4.2+ vs portable), and parameter expansion for basename/dirname without external commands.

**Distribution priority**: Low. This is a 2018 post with well-known shell tricks. Updated March 2026 to verify Bash 5.x compatibility. Not worth active promotion, but the template should exist for reference.

## Hacker News

**Skip.** These are well-known tricks. HN would not find this novel.

## Reddit

### r/commandline

**Text post:**

**Title: Shell tricks that still save me time: redefining commands, portable variable checks, parameter expansion**

A few shell techniques I keep coming back to after 25 years of Unix/Linux work.

**Redefining commands with functions for portability:**

When a script needs to run on SunOS (nawk) and Linux (gawk), people usually set `AWK=/usr/bin/nawk` and execute the variable. Cleaner approach: redefine awk as a function.

```sh
case "$(uname -s)" in
    SunOS)
        awk() { /usr/bin/nawk "$@"; }
        export -f awk  # Bash-only
        ;;
esac
```

Functions take precedence over PATH lookups. The script calls `awk` normally and gets the right implementation.

Caveat: `export -f` is Bash-only. On systems where /bin/sh is dash (Debian, Ubuntu), exported functions won't be visible in child processes.

**Portable variable-defined test:**

Bash 4.2+ has `[[ -v VARNAME ]]`. On older Bash or other shells, it silently evaluates to false even if the variable exists. Safer portable version:

```sh
varisdefined() { typeset -p ${1:-} >/dev/null 2>&1; }
```

**basename/dirname without external commands:**

```sh
_path="/usr/bin/bash"
printf "%s\n" "${_path##*/}"   # basename: bash
printf "%s\n" "${_path%/*}"    # dirname: /usr/bin
```

Watch out: `${_path##*/}` returns empty string if `_path` is empty. Dangerous if feeding the result to rm or mv.

### r/bash

**Text post:**

**Title: Parameter expansion tricks and portable function patterns I use regularly**

Some Bash patterns I've accumulated that I keep reusing across scripts.

ROT13 as a one-liner function:
```sh
rot13() { [[ $# -eq 0 ]] && return; tr a-zA-Z n-za-mN-ZA-M; }
```

Not security. Obfuscation for passing data between scripts where you don't want casual readers to understand the content at a glance. Don't use it for API keys (I've seen people try).

Portable basename/dirname with parameter expansion:
```sh
printf "%s\n" "${path##*/}"   # basename
printf "%s\n" "${path%/*}"    # dirname
```

No external commands, POSIX-compatible, works on minimal systems where basename isn't available.

Variable existence check that works on Bash < 4.2:
```sh
varisdefined() { typeset -p ${1:-} >/dev/null 2>&1; }
```

The `[[ -v VARNAME ]]` syntax doesn't error on old Bash: it silently returns false. Your script proceeds thinking the variable is undefined even when it's set. The typeset approach is safer for portable code.

## LinkedIn

**Skip.** Too niche and too old for LinkedIn distribution.

## Contextual Notes

- Low distribution priority: 2018 content, updated 2026, well-known techniques
- The portability angle (SunOS, POSIX) shows deep Unix experience
- Best used when someone asks about these topics, not for proactive distribution
- Author: 25+ years IT, practical shell scripting since the late 1990s
