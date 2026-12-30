// Swaps the "Rate us" button for a MarketFly button.
(function(){const b=document.getElementById("rate");if(!b)return;
const a=document.createElement("a");a.href="/marketfly/";a.textContent="MarketFly";b.replaceWith(a)})();
