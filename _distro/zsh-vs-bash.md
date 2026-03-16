# Distribution Template: Z Shell vs Bash: Which Shell Reigns Supreme?

**Source**: 2019-10-26-zsh-vs-bash.md
**Words**: ~750 | **Code blocks**: 4 | **Tone**: educational, practical
**Original research**: No (comparison based on experience)

## Core Message

Practical comparison of Zsh and Bash covering tab completion, globbing, spelling correction, floating-point math, suffix aliases, and Oh My Zsh. Updated March 2026: Zsh is now default on macOS since Catalina, comparison still holds.

**Distribution priority**: Low. This is a 2019 comparison post. Zsh vs Bash is well-covered territory. Updated for 2026 but doesn't offer novel insights. The "Watch Out" section (Oh My Zsh startup time, globbing dotfiles, shared history race condition) adds some practical value.

## Hacker News

**Skip.** Zsh vs Bash comparisons are extremely well-covered on HN. Nothing novel here.

## Reddit

### r/commandline

**Text post:**

**Title: Zsh features that justified switching from Bash (and the gotchas I hit)**

I switched from Bash to Zsh some years ago. Here are the features that made it stick and the things that tripped me up.

**Worth switching for:**

Globbing without find:
```sh
echo **/*.sass          # recursive file search
ls -tld *(m+100)        # files modified 100+ days ago
```

Suffix aliases: `alias -s py=vim` then typing `script.py` opens it in Vim instead of executing it. Useful until a colleague inherits your dotfiles and gets very confused.

Floating-point math natively: `echo $((0.5 / 0.2))` gives `2.5`. Bash gives a syntax error.

Smart tab completion that understands command options, not just file paths.

**Gotchas after switching:**

Oh My Zsh startup time creeps up. Fresh install is fast. After 20 plugins and a fancy theme, your terminal takes 200-400ms to open. Profile with `zsh -xv` if it feels slow. Consider lazy-loading plugins or using zinit instead.

`**/*.md` won't match dotfiles by default. Need `setopt GLOB_DOTS` or you'll miss `.hidden/file.md`. Bit me when searching for config files.

Floating-point scripts aren't portable. If someone runs your Zsh script with Bash, `$((0.5 / 0.2))` is a syntax error. Stick to integer math or `bc` for portable scripts.

Shared history across terminals has a race condition with many terminals open. Set `setopt HIST_SAVE_NO_DUPS` and `setopt INC_APPEND_HISTORY` to minimize but don't rely on history as an audit log.

### r/zsh

**Text post:**

**Title: Watch-out list for Bash users switching to Zsh**

After years on Zsh, here's what I wish someone had told me when I switched from Bash:

1. **Oh My Zsh gets slow.** 200-400ms startup with many plugins. Profile it: `zsh -xv`. Consider zinit or lazy-loading before adding your 20th plugin.

2. **Globbing skips dotfiles by default.** `**/*.md` misses `.hidden/file.md`. Add `setopt GLOB_DOTS` to your .zshrc.

3. **Suffix aliases are confusing in shared environments.** `alias -s py=vim` means `script.py` opens in Vim instead of running. Great for you, baffling for anyone using your dotfiles.

4. **Shared history race condition.** 10 terminals writing history simultaneously: entries get lost or duplicated. Use `setopt HIST_SAVE_NO_DUPS` and `setopt INC_APPEND_HISTORY`.

5. **Float math doesn't port to Bash.** Your clever `$((0.5 / 0.2))` becomes a syntax error when someone runs the script with Bash. Use `bc` for portable math.

On the positive side: recursive globbing, smart completions, spelling correction, and the `*(m+100)` file age syntax have permanently spoiled me.

## LinkedIn

**Skip.** Too niche for LinkedIn.

## Contextual Notes

- Low distribution priority: 2019 content, well-covered topic
- The "Watch Out" gotchas are the most valuable part: practical, experience-based
- Updated March 2026 but doesn't add enough novelty for active promotion
- Author: daily Zsh user, 25+ years Unix/Linux experience
