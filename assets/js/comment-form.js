/* No-Comment form: honeypot, timing, math check, email encryption, submit.
   Needs email-encryption.js (window.NoCommentCrypto) loaded first. */
document.addEventListener('DOMContentLoaded', function() {
    var form = document.getElementById('comment-form');
    if (!form) return;

    var status = document.getElementById('cf-status');
    var mathInput = document.getElementById('math-answer');
    var submitBtn = document.getElementById('cf-submit');
    var num1 = Math.floor(Math.random() * 10) + 1;
    var num2 = Math.floor(Math.random() * 10) + 1;
    var expected = num1 + num2;
    var t0 = Date.now();
    var busy = false;

    document.getElementById('math-label').textContent =
        'Anti-spam check: what is ' + num1 + ' plus ' + num2 + '?';
    submitBtn.disabled = false;

    function say(msg) { status.textContent = msg; }

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        if (busy) return;
        say('');
        mathInput.removeAttribute('aria-invalid');

        /* 1. honeypot: bots only, fail silently */
        var honeypot = form.querySelector('input[name="website"]');
        if (honeypot && honeypot.value) return;

        /* 2. timing */
        if (Date.now() - t0 < 3000) {
            say('Please wait a few seconds and press Post again.');
            return;
        }

        /* 3. math */
        if (parseInt(mathInput.value, 10) !== expected || !/^\s*\d+\s*$/.test(mathInput.value)) {
            mathInput.setAttribute('aria-invalid', 'true');
            say('That answer is not right. Please solve the anti-spam question and try again.');
            mathInput.focus();
            return;
        }

        /* 4. encrypt the email; never send it in plaintext */
        var emailField = form.querySelector('input[name="fields[email]"]');
        busy = true;
        submitBtn.disabled = true;
        try {
            if (!window.NoCommentCrypto) throw new Error('encryption script not loaded');
            emailField.value = await window.NoCommentCrypto.encryptEmail(emailField.value);
        } catch (err) {
            console.error('Email encryption failed:', err);
            say('Sorry, your email could not be encrypted, so the comment was not sent. Please reload the page and try again.');
            busy = false;
            submitBtn.disabled = false;
            return;
        }

        /* 5. submit (programmatic submit does not fire this handler again) */
        form.submit();
    });
});
