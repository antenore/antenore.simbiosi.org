---
title: Support My Work
layout: page
permalink: /support/
---

## Support My Work

If you find my content, open-source contributions, or technical guides helpful, consider supporting my work. Your support helps me dedicate more time to creating quality content and contributing to open-source projects.

<div class="support-options-container">
    <div class="support-options">
        <div class="support-option">
            <h3>Buy Me a Coffee</h3>
            <p>One-time support through Buy Me a Coffee platform.</p>
            <a href="https://buymeacoffee.com/f5a3yeqpu" class="support-button coffee-button" target="_blank" rel="noopener">Buy Me a Coffee</a>
        </div>
        
        <div class="support-option">
            <h3>Liberapay</h3>
            <p>Recurring donations through Liberapay.</p>
            <div class="liberapay-button">
                <script src="https://liberapay.com/antenore/widgets/button.js"></script>
                <noscript><a href="https://liberapay.com/antenore/donate"><img alt="Donate using Liberapay" src="https://liberapay.com/assets/widgets/donate.svg"></a></noscript>
            </div>
        </div>
        
        <div class="support-option">
            <h3>Try Codeium</h3>
            <p>Use my referral link to try Codeium, an AI coding assistant I use and recommend.</p>
            <a href="https://codeium.com/refer?referral_code=47cd741214" class="support-button codeium-button" target="_blank" rel="noopener">Try Codeium</a>
        </div>
    </div>

    <div class="support-message">
        <h3>Other Ways to Support</h3>
        <ul>
            <li>Star or contribute to my <a href="https://github.com/antenore">GitHub</a> or <a href="https://gitlab.com/antenore">GitLab</a> projects</li>
            <li>Share my blog posts with others who might find them helpful</li>
            <li>Provide feedback or suggest topics for future posts</li>
        </ul>
    </div>
</div>

<style>
.support-options-container {
    margin: 2rem 0;
}

.support-options {
    display: flex;
    flex-wrap: wrap;
    gap: 2rem;
    margin-bottom: 2rem;
}

.support-option {
    flex: 1 1 300px;
    padding: 1.5rem;
    border-radius: 8px;
    background-color: var(--accent) !important;
    box-shadow: var(--elevation-2);
    text-align: center;
}

.support-option h3 {
    color: var(--primary) !important;
    margin-top: 0;
}

.support-option p {
    color: var(--primary) !important;
    margin-bottom: 1.5rem;
}

.support-button {
    display: inline-block;
    padding: 0.6rem 1.2rem;
    margin-top: 0.5rem;
    border-radius: 4px;
    font-weight: bold;
    text-decoration: none !important;
    transition: all 0.3s ease;
    border: 2px solid transparent;
    background-color: white;
}

.support-button:hover,
.support-button:focus {
    transform: translateY(-2px);
    box-shadow: var(--elevation-2);
    text-decoration: none !important;
    background-color: #f0f0f0;
}

.coffee-button {
    background-color: #FFDD00;
    color: #000000 !important;
}

.coffee-button:hover,
.coffee-button:focus {
    background-color: #E5C700;
}

.codeium-button {
    background-color: var(--accent);
    color: var(--background) !important;
}

.codeium-button:hover,
.codeium-button:focus {
    background-color: #f0f0f0;
    color: var(--accent) !important;
}

.support-message {
    margin-top: 1rem;
    padding: 1.5rem;
    border-radius: 8px;
    background-color: var(--background-alt);
    box-shadow: var(--elevation-1);
}

.liberapay-button {
    margin-top: 1rem;
}

/* Responsive adjustments */
@media (max-width: 768px) {
    .support-options {
        flex-direction: column;
    }
}
</style>
