/* Phase 1 AI Feature UI Previews (prepared sample results, Demo, not real AI) */
(function () {
  function initAiPreviews() {
    const moodChips = document.getElementById("ai-mood-chips");
    if (!moodChips) return;

    const { FOOD_ITEMS } = window.FreshBiteData;
    const { AI_PREVIEWS } = window.FreshBiteData;

    // 1. Mood recommendations (manual selection only)
    const moodOutput = document.getElementById("ai-mood-output");
    function renderMood(key) {
      const mood = AI_PREVIEWS.moodOptions.find((m) => m.key === key) || AI_PREVIEWS.moodOptions[0];
      moodChips.querySelectorAll(".mood-chip").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.mood === mood.key);
      });
      const items = FOOD_ITEMS.filter((f) => mood.itemIds.includes(f.id));
      moodOutput.innerHTML = `<p class="text-muted" style="font-size:0.875rem;">${mood.summary}</p>`;
      items.forEach((item) => {
        const div = document.createElement("div");
        div.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-top:1px solid var(--color-border);";
        div.innerHTML = `<span><strong>${item.name}</strong> • Rs ${item.price}</span><a href="/food/${item.id}" class="btn btn-outline btn-sm">View</a>`;
        moodOutput.appendChild(div);
      });
    }
    AI_PREVIEWS.moodOptions.forEach((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mood-chip";
      btn.dataset.mood = m.key;
      btn.textContent = m.label;
      btn.addEventListener("click", () => renderMood(m.key));
      moodChips.appendChild(btn);
    });
    renderMood(AI_PREVIEWS.moodOptions[0].key);

    // 2. Personalized recommendations
    const persSelect = document.getElementById("ai-personalized-select");
    const persOut = document.getElementById("ai-personalized-output");
    AI_PREVIEWS.personalizedSets.forEach((s, idx) => {
      const opt = document.createElement("option");
      opt.value = String(idx);
      opt.textContent = s.label;
      persSelect.appendChild(opt);
    });
    function renderPers() {
      const set = AI_PREVIEWS.personalizedSets[Number(persSelect.value)] || AI_PREVIEWS.personalizedSets[0];
      const items = FOOD_ITEMS.filter((f) => set.itemIds.includes(f.id));
      persOut.innerHTML = "";
      items.forEach((item) => {
        const row = document.createElement("div");
        row.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-top:1px solid var(--color-border);";
        row.innerHTML = `<span><strong>${item.name}</strong> • Rs ${item.price}</span><button type="button" class="btn btn-primary btn-sm" data-ai-add="${item.id}">Add</button>`;
        row.querySelector("[data-ai-add]").addEventListener("click", () => window.FreshBiteCart.addItem(item.id, 1, []));
        persOut.appendChild(row);
      });
    }
    persSelect.addEventListener("change", renderPers);
    renderPers();

    // 3. Chatbot preview
    const chatLog = document.getElementById("ai-chat-log");
    const chatForm = document.getElementById("ai-chat-form");
    const chatInput = document.getElementById("ai-chat-input");
    function appendChat(sender, text) {
      const bubble = document.createElement("div");
      bubble.style.cssText =
        sender === "user"
          ? "align-self:flex-end; background:var(--color-primary); color:var(--color-charcoal); padding:8px 12px; border-radius:8px; max-width:85%; font-size:0.875rem; font-weight:500;"
          : "align-self:flex-start; background:var(--color-white); border:1px solid var(--color-border); padding:8px 12px; border-radius:8px; max-width:85%; font-size:0.875rem;";
      bubble.textContent = text;
      chatLog.appendChild(bubble);
      chatLog.scrollTop = chatLog.scrollHeight;
    }
    appendChat("bot", "Demo Assistant: Ask about budget picks, Haldwani areas, coupons, or vegetarian options (Demo, not real AI).");

    function handlePrompt(q) {
      const clean = q.trim();
      if (!clean) return;
      appendChat("user", clean);
      const lower = clean.toLowerCase();
      let reply = "Demo Assistant: Try asking about 'budget', 'haldwani', 'coupon', or 'veg'. (Prepared demo replies only.)";
      if (lower.includes("budget") || lower.includes("200") || lower.includes("cheap")) reply = AI_PREVIEWS.chatbotReplies.budget;
      else if (lower.includes("haldwani") || lower.includes("area") || lower.includes("locality")) reply = AI_PREVIEWS.chatbotReplies.haldwani;
      else if (lower.includes("coupon") || lower.includes("offer") || lower.includes("discount")) reply = AI_PREVIEWS.chatbotReplies.coupon;
      else if (lower.includes("veg")) reply = AI_PREVIEWS.chatbotReplies.veg;
      appendChat("bot", reply);
    }

    document.querySelectorAll("[data-chat-prompt]").forEach((btn) => {
      btn.addEventListener("click", () => handlePrompt(btn.getAttribute("data-chat-prompt")));
    });
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handlePrompt(chatInput.value);
      chatInput.value = "";
    });

    // 4. Budget Meal Planner
    const budgetInput = document.getElementById("ai-budget-input");
    const budgetBtn = document.getElementById("ai-budget-run");
    const budgetOut = document.getElementById("ai-budget-output");
    function renderBudget() {
      const maxBudget = Number(budgetInput.value) || 300;
      const matches = FOOD_ITEMS.filter((f) => f.price <= maxBudget).slice(0, 4);
      if (matches.length === 0) {
        budgetOut.innerHTML = `<p class="text-muted">No sample dishes under Rs ${maxBudget}. Try Rs 150 or higher.</p>`;
        return;
      }
      budgetOut.innerHTML = "";
      matches.forEach((f) => {
        const div = document.createElement("div");
        div.style.cssText = "display:flex; justify-content:space-between; padding:8px 0; border-top:1px solid var(--color-border);";
        div.innerHTML = `<span><strong>${f.name}</strong></span><span>Rs ${f.price}</span>`;
        budgetOut.appendChild(div);
      });
    }
    budgetBtn.addEventListener("click", renderBudget);
    renderBudget();

    // 5. Nutrition Analyzer
    const nutSelect = document.getElementById("ai-nutrition-select");
    const nutOut = document.getElementById("ai-nutrition-output");
    FOOD_ITEMS.forEach((f) => {
      const opt = document.createElement("option");
      opt.value = String(f.id);
      opt.textContent = f.name;
      nutSelect.appendChild(opt);
    });
    function renderNutrition() {
      const f = FOOD_ITEMS.find((x) => x.id === Number(nutSelect.value)) || FOOD_ITEMS[0];
      const n = f.nutrition;
      const allergens = f.allergens.length ? f.allergens.join(", ") : "Not provided";
      nutOut.innerHTML = `
        <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:8px; margin-bottom:10px;">
          <div class="badge badge-outline" style="padding:8px; border-radius:8px;">Calories: ${n.calories} kcal</div>
          <div class="badge badge-outline" style="padding:8px; border-radius:8px;">Protein: ${n.protein_g} g</div>
          <div class="badge badge-outline" style="padding:8px; border-radius:8px;">Carbs: ${n.carbs_g} g</div>
          <div class="badge badge-outline" style="padding:8px; border-radius:8px;">Fat: ${n.fat_g} g</div>
        </div>
        <p class="text-muted" style="font-size:0.8125rem; margin:0;">
          Allergens: <strong>${allergens}</strong> • Source: Sample menu specification (Demo, not medical advice).
        </p>
      `;
    }
    nutSelect.addEventListener("change", renderNutrition);
    renderNutrition();

    // 6. Smart Deal Finder
    const dealInput = document.getElementById("ai-deal-subtotal");
    const dealBtn = document.getElementById("ai-deal-check");
    const dealOut = document.getElementById("ai-deal-output");
    function renderDeal() {
      const sub = Math.max(0, Number(dealInput.value) || 0);
      const r1 = window.FreshBiteCart.calculateTotals(sub, "FRESH10");
      const r2 = window.FreshBiteCart.calculateTotals(sub, "WELCOME50");
      const best = r1.discount >= r2.discount ? { code: "FRESH10", res: r1 } : { code: "WELCOME50", res: r2 };
      if (best.res.discount === 0) {
        dealOut.innerHTML = `<p class="text-muted" style="margin:0;">No demo coupon applies at Rs ${sub}. Minimum is Rs 199 (WELCOME50).</p>`;
        return;
      }
      dealOut.innerHTML = `
        <div class="offer-card" style="padding:12px;">
          <div>
            <strong>Best Demo Match: ${best.code}</strong>
            <div class="text-muted" style="font-size:0.8125rem;">
              Saves Rs ${best.res.discount.toFixed(2)} • Estimated Total Rs ${best.res.total.toFixed(2)} (incl. 5% demo tax &amp; Rs 30 delivery)
            </div>
          </div>
          <a href="/cart" class="btn btn-outline btn-sm">Open Cart</a>
        </div>
      `;
    }
    dealBtn.addEventListener("click", renderDeal);
    renderDeal();

    // 7. Voice Search Preview (no microphone recording)
    const voiceSamples = document.getElementById("ai-voice-samples");
    const voiceOut = document.getElementById("ai-voice-output");
    function renderVoice(idx) {
      const sample = AI_PREVIEWS.voiceSamples[idx] || AI_PREVIEWS.voiceSamples[0];
      const items = FOOD_ITEMS.filter((f) => sample.matchedItemIds.includes(f.id));
      voiceOut.innerHTML = `<p style="margin-bottom:8px;"><i class="bi bi-mic" aria-hidden="true"></i> Simulated query: <strong>"${sample.phrase}"</strong></p>`;
      items.forEach((f) => {
        const div = document.createElement("div");
        div.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-top:1px solid var(--color-border);";
        div.innerHTML = `<span><strong>${f.name}</strong> • Rs ${f.price}</span><a href="/food/${f.id}" class="btn btn-outline btn-sm">Inspect Dish</a>`;
        voiceOut.appendChild(div);
      });
    }
    AI_PREVIEWS.voiceSamples.forEach((s, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-outline btn-sm";
      btn.innerHTML = `<i class="bi bi-mic" aria-hidden="true"></i> <span>"${s.phrase}"</span>`;
      btn.addEventListener("click", () => renderVoice(idx));
      voiceSamples.appendChild(btn);
    });
    renderVoice(0);
  }

  document.addEventListener("DOMContentLoaded", initAiPreviews);
})();
