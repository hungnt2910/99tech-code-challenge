const TOKENS = [
  { symbol: "BTC", name: "Bitcoin", id: "bitcoin" },
  { symbol: "ETH", name: "Ethereum", id: "ethereum" },
  { symbol: "USDT", name: "Tether", id: "tether" },
  { symbol: "BNB", name: "BNB", id: "binancecoin" },
  { symbol: "SOL", name: "Solana", id: "solana" },
  { symbol: "USDC", name: "USD Coin", id: "usd-coin" },
  { symbol: "XRP", name: "XRP", id: "ripple" },
  { symbol: "DOGE", name: "Dogecoin", id: "dogecoin" },
  { symbol: "ADA", name: "Cardano", id: "cardano" },
  { symbol: "MATIC", name: "Polygon", id: "matic-network" },
  { symbol: "DOT", name: "Polkadot", id: "polkadot" },
  { symbol: "DAI", name: "Dai", id: "dai" },
  { symbol: "TRX", name: "TRON", id: "tron" },
  { symbol: "AVAX", name: "Avalanche", id: "avalanche-2" },
  { symbol: "SHIB", name: "Shiba Inu", id: "shiba-inu" },
];

let fromToken = TOKENS[0];
let toToken = TOKENS[1];
let prices = {};

const getTokenIcon = (symbol) =>
  `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/${symbol.toLowerCase()}.svg`;

const updateTokenDisplay = () => {
  document.getElementById("fromTokenImg").src = getTokenIcon(fromToken.symbol);
  document.getElementById("fromTokenSymbol").textContent = fromToken.symbol;
  document.getElementById("toTokenImg").src = getTokenIcon(toToken.symbol);
  document.getElementById("toTokenSymbol").textContent = toToken.symbol;
};

const positionDropdown = (button, dropdown) => {
  const rect = button.getBoundingClientRect();
  dropdown.style.top = `${rect.bottom + 8}px`;
  dropdown.style.right = `${window.innerWidth - rect.right}px`;
};

const createDropdownItem = (token, isFrom) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "dropdown-item";
  button.innerHTML = `
        <img src="${getTokenIcon(token.symbol)}" alt="${token.symbol}" 
             onerror="this.src='https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/generic.svg'">
        <div class="token-info">
          <span class="token-name">${token.symbol}</span>
          <span class="token-full-name">${token.name}</span>
        </div>
        ${prices[token.id] ? `<span class="token-price">$${prices[token.id].usd.toLocaleString()}</span>` : ""}
      `;
  button.onclick = () => {
    if (isFrom) {
      fromToken = token;
      document.getElementById("fromDropdown").classList.remove("show");
    } else {
      toToken = token;
      document.getElementById("toDropdown").classList.remove("show");
    }
    updateTokenDisplay();
    calculateExchange();
  };
  return button;
};

const populateDropdowns = () => {
  const fromDropdown = document.getElementById("fromDropdown");
  const toDropdown = document.getElementById("toDropdown");

  fromDropdown.innerHTML = "";
  toDropdown.innerHTML = "";

  TOKENS.forEach((token) => {
    fromDropdown.appendChild(createDropdownItem(token, true));
    toDropdown.appendChild(createDropdownItem(token, false));
  });
};

const fetchPrices = async () => {
  try {
    const ids = TOKENS.map((t) => t.id).join(",");
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`,
    );
    prices = await response.json();
    populateDropdowns();
    calculateExchange();
  } catch (err) {
    console.error("Error fetching prices:", err);
    showError("Unable to fetch prices. Please try again.");
  }
};

const calculateExchange = () => {
  const fromAmount = document.getElementById("fromAmount").value;
  const toAmountEl = document.getElementById("toAmount");
  const fromUsdEl = document.getElementById("fromUsdValue");
  const toUsdEl = document.getElementById("toUsdValue");
  const rateInfoEl = document.getElementById("rateInfo");
  const rateEl = document.getElementById("exchangeRate");

  if (fromAmount && prices[fromToken.id] && prices[toToken.id]) {
    const fromPrice = prices[fromToken.id].usd;
    const toPrice = prices[toToken.id].usd;
    const toAmount = ((parseFloat(fromAmount) * fromPrice) / toPrice).toFixed(
      8,
    );

    toAmountEl.value = toAmount;
    fromUsdEl.textContent = `≈ $${(parseFloat(fromAmount) * fromPrice).toLocaleString(undefined, { maximumFractionDigits: 2 })} USD`;
    toUsdEl.textContent = `≈ $${(parseFloat(toAmount) * toPrice).toLocaleString(undefined, { maximumFractionDigits: 2 })} USD`;

    rateEl.textContent = `1 ${fromToken.symbol} = ${(toAmount / fromAmount).toFixed(6)} ${toToken.symbol}`;
    rateInfoEl.classList.remove("hidden");
  } else {
    toAmountEl.value = "";
    fromUsdEl.textContent = "";
    toUsdEl.textContent = "";
    rateInfoEl.classList.add("hidden");
  }
};

const showError = (message) => {
  const errorEl = document.getElementById("errorMessage");
  errorEl.textContent = message;
  errorEl.classList.add("show");
  setTimeout(() => errorEl.classList.remove("show"), 3000);
};

// Event Listeners
document.getElementById("fromAmount").addEventListener("input", (e) => {
  const value = e.target.value;
  if (value === "" || /^\d*\.?\d*$/.test(value)) {
    calculateExchange();
  } else {
    e.target.value = value.slice(0, -1);
  }
});

document.getElementById("fromTokenBtn").addEventListener("click", (e) => {
  const dropdown = document.getElementById("fromDropdown");
  const isShowing = dropdown.classList.contains("show");

  // Close other dropdown
  document.getElementById("toDropdown").classList.remove("show");

  if (!isShowing) {
    positionDropdown(e.currentTarget, dropdown);
    dropdown.classList.add("show");
  } else {
    dropdown.classList.remove("show");
  }
});

document.getElementById("toTokenBtn").addEventListener("click", (e) => {
  const dropdown = document.getElementById("toDropdown");
  const isShowing = dropdown.classList.contains("show");

  // Close other dropdown
  document.getElementById("fromDropdown").classList.remove("show");

  if (!isShowing) {
    positionDropdown(e.currentTarget, dropdown);
    dropdown.classList.add("show");
  } else {
    dropdown.classList.remove("show");
  }
});

document.getElementById("swapBtn").addEventListener("click", () => {
  const temp = fromToken;
  fromToken = toToken;
  toToken = temp;

  const fromAmount = document.getElementById("fromAmount").value;
  const toAmount = document.getElementById("toAmount").value;
  document.getElementById("fromAmount").value = toAmount;

  updateTokenDisplay();
  calculateExchange();
});

document.getElementById("swapForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const fromAmount = document.getElementById("fromAmount").value;
  const toAmount = document.getElementById("toAmount").value;

  if (!fromAmount || parseFloat(fromAmount) <= 0) {
    showError("Please enter a valid amount");
    return;
  }

  alert(
    `Swap successful! ${fromAmount} ${fromToken.symbol} → ${toAmount} ${toToken.symbol}`,
  );
});

// Close dropdowns when clicking outside
document.addEventListener("click", (e) => {
  if (!e.target.closest(".token-selector") && !e.target.closest(".dropdown")) {
    document.getElementById("fromDropdown").classList.remove("show");
    document.getElementById("toDropdown").classList.remove("show");
  }
});

// Initialize
updateTokenDisplay();
fetchPrices();
setInterval(fetchPrices, 30000);
