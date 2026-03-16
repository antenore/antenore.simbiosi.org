# Distribution Template: VimSafe - A Vim Password Safe (Vault) Like Tool

**Source**: 2019-11-25-vim-safe.md
**Words**: ~569 | **Code blocks**: 7 | **Tone**: project documentation
**Original research**: Yes (author's own project)

## Core Message

VimSafe is a Vim plugin that turns Vim into a password vault using its built-in Blowfish2 encryption. No external dependencies. Entries are stored in a structured YAML-like format with folding, concealed passwords, and clipboard integration. Not Neovim compatible yet.

**Distribution priority**: Low. This is a 2019 project page for a niche Vim plugin. The audience is small (Vim users who want a text-based password vault). Not worth active promotion, but the template should exist.

## Hacker News

**Skip.** Niche project, small audience. If submitted, it would be as a Show HN.

## Reddit

### r/vim

**Text post:**

**Title: VimSafe: password vault using Vim's built-in Blowfish2 encryption (no external deps)**

I built a Vim plugin that turns Vim into a password manager. It uses Vim's native Blowfish2 encryption: no external tools, no daemon, no browser extension.

How it works:
- Entries in a structured format: Group.SubGroup, User, Password, URL, Notes
- Passwords are concealed with asterisks when the file is open
- Entries are folded by group
- F1/F2 copies username/password to system clipboard
- F8 generates random passwords
- Tab/Shift-Tab navigates between fields

Requirements: Vim 7.4.401+ and the Yankitute plugin.

The trade-off is obvious: this is not as secure as KeePass or 1Password. Blowfish2 is decent encryption but it's Vim's implementation, not a purpose-built crypto library. I use it for low-stakes credentials where I want something quick and always available in my terminal.

Not compatible with Neovim (different encryption implementation).

Repo: gitlab.com/antenore/vim-safe

### r/commandline

**Text post:**

**Title: Terminal-only password vault built as a Vim plugin (Blowfish2, no dependencies)**

For anyone who lives in the terminal and wants a password manager that doesn't require leaving it: VimSafe uses Vim's built-in Blowfish2 encryption to store credentials in a structured, encrypted file.

Open the file, Vim asks for the encryption password, entries unfold. Passwords are concealed with asterisks. F1 copies username, F2 copies password to clipboard. That's it.

No daemon, no browser extension, no external dependencies beyond Vim 7.4+ and one plugin (Yankitute).

I built this for the use case where you need quick access to credentials from a terminal session and don't want to alt-tab to a GUI password manager.

Honest limitation: this isn't KeePass-level security. It's Vim's Blowfish2 implementation. Good enough for SSH jump host credentials and service account passwords. Not where I'd put my banking credentials.

## LinkedIn

**Skip.** Too niche for LinkedIn.

## Contextual Notes

- Low distribution priority: 2019 niche project page
- The honest security caveat ("not KeePass-level") builds credibility
- Neovim incompatibility is worth noting since many Vim users have switched
- Author: long-time Vim user, practical tooling approach
