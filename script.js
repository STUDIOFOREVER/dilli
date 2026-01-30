const longUrlInput = document.getElementById('longUrl');
const shortenBtn = document.getElementById('shortenBtn');
const resultsDiv = document.getElementById('results');
const errorMsg = document.getElementById('errorMsg');
const statsDiv = document.getElementById('stats');
const totalCountSpan = document.getElementById('totalCount');
let totalUrls = 0;

async function shortenUrl() {
    const longUrl = longUrlInput.value.trim();
    if (!longUrl) { showError('Please enter a URL'); return; }
    if (!isValidUrl(longUrl)) { showError('Please enter a valid URL'); return; }
    shortenBtn.disabled = true;
    shortenBtn.textContent = 'Shortening...';
    hideError();
    try {
        const response = await fetch(`https://api.shrtco.de/v2/shorten?url=${encodeURIComponent(longUrl)}`);
        const data = await response.json();
        if (data.ok) {
            displayResult(longUrl, data.result.full_short_link);
            totalUrls++;
            updateStats();
            longUrlInput.value = '';
            longUrlInput.focus();
        } else { throw new Error(data.error || 'API error'); }
    } catch (error) {
        showError('Failed to shorten URL. Please try again.');
        console.error('Error:', error);
    } finally {
        shortenBtn.disabled = false;
        shortenBtn.textContent = 'Shorten URL';
    }
}
function isValidUrl(string) {
    try { new URL(string); return true; } catch (_) { return false; }
}
function displayResult(originalUrl, shortUrl) {
    const resultDiv = document.createElement('div');
    resultDiv.className = 'result-item';
    resultDiv.innerHTML = `
        <div class="short-url" onclick="copyUrl('${shortUrl}')">${shortUrl}</div>
        <button class="copy-btn" onclick="copyUrl('${shortUrl}')">Copy</button>
    `;
    resultsDiv.insertBefore(resultDiv, resultsDiv.firstChild);
}
async function copyUrl(url) {
    try {
        await navigator.clipboard.writeText(url);
        const copyBtn = event.target;
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        copyBtn.classList.add('copied');
        setTimeout(() => {
            copyBtn.textContent = originalText;
            copyBtn.classList.remove('copied');
        }, 2000);
    } catch (err) { console.error('Failed to copy: ', err); }
}
function showError(message) { errorMsg.textContent = message; errorMsg.style.display = 'block'; }
function hideError() { errorMsg.style.display = 'none'; }
function updateStats() { totalCountSpan.textContent = totalUrls; statsDiv.style.display = 'block'; }
shortenBtn.addEventListener('click', shortenUrl);
longUrlInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') shortenUrl(); });
longUrlInput.focus();
