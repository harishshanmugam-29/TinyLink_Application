const form = document.getElementById("linkForm");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
      targeturl: form.targeturl.value,
      shortcode: form.shortcode.value,
    };

    const res = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.status === 409) {
      alert("Shortcode already exists!");
      return;
    }

    if (!res.ok) {
      alert("Error creating link!");
      return;
    }

    const result = await res.json();
    const div = document.getElementById("shortlink");
    div.innerHTML = `<p>Your short link: <a href="/${result.link.shortcode}" target="_blank">/${result.link.shortcode}</a></p>`;

    // Clear form
    form.targeturl.value = "";
    form.shortcode.value = "";
  });
}
