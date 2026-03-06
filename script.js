// Mock Data for Tickers
const pairs = [
    { symbol: 'BTC/USD', price: 64230.50, change: 2.5 },
    { symbol: 'ETH/USD', price: 3450.20, change: -1.2 },
    { symbol: 'SOL/USD', price: 145.80, change: 5.4 },
    { symbol: 'ADA/USD', price: 0.45, change: 0.8 },
    { symbol: 'XRP/USD', price: 0.62, change: -0.5 },
    { symbol: 'DOT/USD', price: 7.20, change: 1.1 }
];

// Initialize Ticker Tape
function initTicker() {
    const tickerContainer = document.getElementById('ticker-tape');
    let html = '';
    // Duplicate for seamless scroll
    const displayPairs = [...pairs, ...pairs, ...pairs];

    displayPairs.forEach(pair => {
        const sign = pair.change >= 0 ? '+' : '';
        const colorClass = pair.change >= 0 ? 'up' : 'down';
        html += `<div class="ticker-item">
            <span>${pair.symbol}</span>
            <span>$${pair.price.toFixed(2)}</span>
            <span class="${colorClass}">${sign}${pair.change}%</span>
        </div>`;
    });

    tickerContainer.innerHTML = html;
}

// Initialize Watchlist
function initWatchlist() {
    const watchlist = document.getElementById('watchlist');
    let html = '';

    pairs.forEach(pair => {
        const colorClass = pair.change >= 0 ? 'up' : 'down';
        html += `<div class="watch-item" onclick="selectPair('${pair.symbol}', ${pair.price})">
            <div>
                <div style="font-weight: 600;">${pair.symbol}</div>
                <div style="font-size: 0.75rem; color: #94a3b8;">Vol: ${(Math.random() * 1000).toFixed(1)}M</div>
            </div>
            <div style="text-align: right;">
                <div class="${colorClass}">$${pair.price.toFixed(2)}</div>
                <div class="${colorClass}" style="font-size: 0.75rem;">${pair.change}%</div>
            </div>
        </div>`;
    });

    watchlist.innerHTML = html;
}

// Order Type Switcher
window.switchOrderType = function (type) {
    const tabs = document.querySelectorAll('.order-tabs button');
    const submitBtn = document.getElementById('submit-order');

    tabs.forEach(tab => tab.classList.remove('active'));

    if (type === 'buy') {
        tabs[0].classList.add('active');
        submitBtn.className = 'btn btn-buy';
        submitBtn.textContent = 'Buy ' + document.getElementById('current-pair').textContent.split('/')[0];
    } else {
        tabs[1].classList.add('active');
        submitBtn.className = 'btn btn-sell';
        submitBtn.textContent = 'Sell ' + document.getElementById('current-pair').textContent.split('/')[0];
    }
}

// Pair Selection
window.selectPair = function (symbol, price) {
    document.getElementById('current-pair').textContent = symbol;
    document.getElementById('current-price').textContent = '$' + price.toFixed(2);
    document.getElementById('order-price').value = price.toFixed(2);

    const coin = symbol.split('/')[0];
    const amountSuffix = document.querySelector('#order-amount + .suffix');
    if (amountSuffix) amountSuffix.textContent = coin;

    const submitBtn = document.getElementById('submit-order');
    const type = submitBtn.classList.contains('btn-buy') ? 'Buy' : 'Sell';
    submitBtn.textContent = `${type} ${coin}`;

    generateMockChartData();
    drawChart();
}

// Input calculation
const amountInput = document.getElementById('order-amount');
const priceInput = document.getElementById('order-price');
const totalInput = document.getElementById('order-total');

function calculateTotal() {
    const amount = parseFloat(amountInput.value) || 0;
    const price = parseFloat(priceInput.value) || 0;
    totalInput.value = (amount * price).toFixed(2);
}

amountInput.addEventListener('input', calculateTotal);
priceInput.addEventListener('input', calculateTotal);

// Canvas Chart Drawing (Mock Candlesticks)
let chartData = [];

function generateMockChartData() {
    chartData = [];
    let currentPrice = parseFloat(document.getElementById('current-price').textContent.replace('$', '').replace(',', ''));

    for (let i = 0; i < 50; i++) {
        const open = currentPrice + (Math.random() - 0.5) * currentPrice * 0.02;
        const close = open + (Math.random() - 0.5) * currentPrice * 0.02;
        const high = Math.max(open, close) + Math.random() * currentPrice * 0.01;
        const low = Math.min(open, close) - Math.random() * currentPrice * 0.01;

        chartData.push({ open, close, high, low });
        currentPrice = close;
    }
}

function drawChart() {
    const canvas = document.getElementById('tradingChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Set actual size in memory
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    ctx.clearRect(0, 0, width, height);

    if (chartData.length === 0) return;

    // Find min and max
    let minPrice = Infinity;
    let maxPrice = -Infinity;

    chartData.forEach(candle => {
        if (candle.low < minPrice) minPrice = candle.low;
        if (candle.high > maxPrice) maxPrice = candle.high;
    });

    const padding = (maxPrice - minPrice) * 0.1;
    minPrice -= padding;
    maxPrice += padding;

    const candleWidth = (width / chartData.length) * 0.6;
    const spacing = width / chartData.length;

    // Draw Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
        const y = height * (i / 5);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }

    // Draw Candles
    chartData.forEach((candle, index) => {
        const x = index * spacing + spacing / 2;
        const getY = (price) => height - ((price - minPrice) / (maxPrice - minPrice)) * height;

        const isUp = candle.close >= candle.open;
        const color = isUp ? '#10b981' : '#ef4444';

        ctx.strokeStyle = color;
        ctx.fillStyle = color;

        // Draw Wick
        ctx.beginPath();
        ctx.moveTo(x, getY(candle.high));
        ctx.lineTo(x, getY(candle.low));
        ctx.stroke();

        // Draw Body
        const yOpen = getY(candle.open);
        const yClose = getY(candle.close);
        const bodyHeight = Math.max(Math.abs(yClose - yOpen), 1);

        const yTop = Math.min(yOpen, yClose);

        ctx.fillRect(x - candleWidth / 2, yTop, candleWidth, bodyHeight);
    });
}

// Add resize listener
window.addEventListener('resize', drawChart);

// Add interaction to timeframes
document.querySelectorAll('.chart-timeframes button').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.chart-timeframes button').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        generateMockChartData();
        drawChart();
    });
});

// Navigation Logic
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = ['trade', 'markets', 'portfolio'];

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('href').replace('#', '');

            // Hide all sections
            sections.forEach(id => {
                const element = document.getElementById(id);
                if (element) element.style.display = 'none';
            });

            // Show target section
            const targetEl = document.getElementById(target);
            if (targetEl) {
                targetEl.style.display = target === 'trade' ? 'grid' : 'block';
            }

            // Update active link
            navLinks.forEach(l => l.style.color = 'var(--text-muted)');
            link.style.color = 'var(--primary)';
        });
    });
}

function initMarkets() {
    const grid = document.getElementById('market-grid');
    if (!grid) return;

    let html = '';
    pairs.forEach(pair => {
        const colorClass = pair.change >= 0 ? 'up' : 'down';
        html += `
        <div class="market-card">
            <h3>${pair.symbol}</h3>
            <div class="value" style="font-size: 1.5rem; margin: 0.5rem 0;">$${pair.price.toLocaleString()}</div>
            <div class="${colorClass}">${pair.change}%</div>
            <button class="btn btn-outline" style="width: 100%; margin-top: 1rem" onclick="window.location.hash='#trade'; selectPair('${pair.symbol}', ${pair.price}); document.querySelector('.nav-links a[href=\'#trade\']').click();">Trade</button>
        </div>`;
    });
    grid.innerHTML = html;
}

function initPortfolio() {
    const assetList = document.getElementById('portfolio-assets');
    if (!assetList) return;

    const mockAssets = [
        { name: 'Bitcoin', symbol: 'BTC', balance: '0.45', value: '$28,903.72' },
        { name: 'Ethereum', symbol: 'ETH', balance: '2.5', value: '$8,625.50' },
        { name: 'Solana', symbol: 'SOL', balance: '45.0', value: '$6,561.00' }
    ];

    let html = '';
    mockAssets.forEach(asset => {
        html += `
        <div class="asset-row">
            <div>
                <strong>${asset.name}</strong>
                <div style="font-size: 0.8rem; color: var(--text-muted)">${asset.symbol}</div>
            </div>
            <div style="text-align: right">
                <div>${asset.value}</div>
                <div style="font-size: 0.8rem; color: var(--text-muted)">${asset.balance} ${asset.symbol}</div>
            </div>
        </div>`;
    });
    assetList.innerHTML = html;
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    initTicker();
    initWatchlist();
    initNavigation();
    initMarkets();
    initPortfolio();
    generateMockChartData();

    // Set initial link color
    document.querySelector('.nav-links a[href="#trade"]').style.color = 'var(--primary)';

    setTimeout(drawChart, 100);
});
