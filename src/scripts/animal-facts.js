(() => {
  const facts = [...document.querySelectorAll(".animal_fact_template")];
  const container = document.getElementById("animal-fact");
  const button = document.getElementById("another-animal-fact");
  let previousIndex = -1;

  function showRandomFact() {
    // Draw from the other facts without immediately repeating the current one.
    let index = Math.floor(Math.random() * (facts.length - (previousIndex >= 0 ? 1 : 0)));
    if (previousIndex >= 0 && index >= previousIndex) index += 1;

    container.querySelector("video")?.pause();
    container.replaceChildren(facts[index].content.cloneNode(true));
    previousIndex = index;
  }

  if (!facts.length) return;

  const params = new URLSearchParams(location.search);

  // Review mode: ?all lists the newest facts first.
  if (params.has("all")) {
    container.removeAttribute("aria-live");
    container.replaceChildren(...facts.toReversed().map((template) => {
      const section = document.createElement("section");
      section.className = "animal_fact_review";
      section.append(template.content.cloneNode(true));
      return section;
    }));
    return;
  }

  if (params.has("last")) {
    container.replaceChildren(facts[facts.length - 1].content.cloneNode(true));
    return;
  }

  showRandomFact();
  if (facts.length > 1) {
    button.hidden = false;
    button.addEventListener("click", showRandomFact);
  }
})();
