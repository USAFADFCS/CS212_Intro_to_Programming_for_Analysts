// JupyterLite reads this before registering its worker. Keep it inside this site.
(() => {
  let config = document.getElementById("jupyter-config-data");
  const settings = config ? JSON.parse(config.textContent || "{}") : {};
  settings.baseUrl ??= new URL(".", window.location.href).pathname;
  if (!config) {
    config = document.createElement("script");
    config.id = "jupyter-config-data";
    config.type = "application/json";
    document.head.appendChild(config);
  }
  config.textContent = JSON.stringify(settings);
})();

// Group the generated lesson links while leaving Resources independent.
document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector(".bd-docs-nav");
  if (!nav) return;
  for (const caption of nav.querySelectorAll(".bd-toc-item > p.caption")) {
    const lessons = caption.nextElementSibling;
    const block = caption.textContent.trim().match(/^Block (\d+)\b/);
    if (!block || !lessons?.matches("ul.bd-sidenav")) continue;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "block-toggle";
    lessons.id ||= "lesson-block-" + block[1];
    button.setAttribute("aria-controls", lessons.id);
    button.append(...caption.childNodes);
    caption.append(button);

    function expand(open) {
      button.setAttribute("aria-expanded", String(open));
      lessons.hidden = !open;
    }
    expand(lessons.classList.contains("current"));
    button.addEventListener("click", () => expand(lessons.hidden));
  }

  // The theme restores the last sidebar position and moves this nav into a mobile dialog.
  const current = nav.querySelector("ul.current .toctree-l1.current > a");
  if (!current) return;
  current.setAttribute("aria-current", "page");
  function revealLesson() {
    const sidebar = current.closest(".bd-sidebar-primary");
    if (!sidebar || !current.getClientRects().length) return;
    const link = current.getBoundingClientRect();
    const panel = sidebar.getBoundingClientRect();
    if (link.top < panel.top || link.bottom > panel.bottom) {
      sidebar.scrollTop += link.top - panel.top - sidebar.clientHeight / 3;
    }
  }
  window.addEventListener("load", revealLesson);
  document.querySelector(".primary-toggle")?.addEventListener("click", () => {
    requestAnimationFrame(revealLesson);
  });
});

// The two measures use different units and share a fixed pair of observations.
document.addEventListener("DOMContentLoaded", () => {
  for (const demo of document.querySelectorAll("[data-room-demo]")) {
    const selector = demo.querySelector("select");
    const bars = demo.querySelectorAll(".scale-bars b");
    function refreshMeasure() {
      const ratio = selector.value === "ratio";
      const values = ratio ? [84 / 60, 48 / 24] : [84, 48];
      const scale = ratio ? 2.5 : 120;
      bars.forEach((bar, i) => {
        bar.style.width = (100 * values[i] / scale) + "%";
        bar.textContent = String(values[i]);
      });
      demo.querySelector('[role="status"]').textContent = ratio
        ? "Room B has more visitors per seat."
        : "Room A has the larger visitor count.";
    }
    selector.addEventListener("change", refreshMeasure);
    refreshMeasure();
  }
});

// This example only changes the diagram. No files or repositories are touched.
document.addEventListener("DOMContentLoaded", () => {
  const trace = document.querySelector("[data-git-trace]");
  if (!trace) return;
  // Each row holds working file, index, HEAD and GitHub after the action.
  const steps = [
    [[10, 8, 8, 8], "Save in VS Code", "Only the working file changes. Git sees an unstaged edit."],
    [[10, 10, 8, 8], "git add report.py", "The staging area now holds the saved version with 10."],
    [[12, 10, 8, 8], "Save in VS Code", "The working file holds 12. The next commit will record the staged value, 10."],
    [[12, 10, 10, 8], 'git commit -m "Raise cutoff"', "The commit records 10. The newer edit to 12 stays in the working file."],
    [[12, 10, 10, 10], "git push", "GitHub receives 10. To send 12, stage the file again, commit and push."],
  ];
  const buttons = trace.querySelectorAll(".git-actions button");
  const places = trace.querySelectorAll(".git-locations > div");
  function showStep(index) {
    const [values, command, explanation] = steps[index];
    buttons.forEach((btn, i) => btn.setAttribute("aria-pressed", String(i === index)));
    places.forEach((place, i) => {
      place.querySelector("code").textContent = "limit = " + values[i];
      place.classList.toggle("git-updated", values[i] !== (index ? steps[index - 1][0][i] : 8));
    });
    trace.querySelector(".git-command").textContent = command;
    trace.querySelector(".git-result").textContent = explanation;
  }
  buttons.forEach((btn, i) => btn.addEventListener("click", () => showStep(i)));
  showStep(0);
  trace.querySelector(".git-actions").hidden = false;
});

// Lesson 1 simulations. Leave the static examples readable without JavaScript.
document.addEventListener("DOMContentLoaded", () => {
  const editor = document.querySelector("[data-save-demo]");
  if (editor) {
    const save = editor.querySelector("[data-save]");
    const disk = editor.querySelector(".l01-disk b");
    const saved = editor.querySelector(".l01-file-state");
    const output = editor.querySelector(".l01-last-run");
    const note = editor.querySelector('[role="status"]');
    const initial = disk.textContent;
    const edit = editor.querySelector(".l01-code b").textContent;
    function reset() {
      disk.textContent = initial;
      saved.textContent = "● Unsaved";
      save.disabled = false;
      output.textContent = "";
      note.textContent = "Run the script, save the file, then run it again. Compare the terminal output with the value on disk.";
    }
    editor.querySelector("[data-run]").addEventListener("click", () => {
      output.textContent = "Cutoff: " + disk.textContent;
      note.textContent = save.disabled
        ? "Python read the saved file again. The terminal now shows the new cutoff."
        : "Python read 8 from disk. Save the edit to write 10 to disk before the next run.";
    });
    save.addEventListener("click", () => {
      disk.textContent = edit;
      saved.textContent = "Saved";
      save.disabled = true;
      note.textContent = "The file now holds 10. Saving leaves the terminal unchanged. Run the script again.";
    });
    editor.querySelector("[data-reset]").addEventListener("click", reset);
    reset();
    editor.querySelector(".l01-actions").hidden = false;
  }

  const debug = document.querySelector("[data-debug-demo]");
  if (debug) {
    const step = debug.querySelector("[data-step]");
    const line = debug.querySelector(".l01-break");
    const note = debug.querySelector('[role="status"]');
    const question = Array.from(note.childNodes);
    step.addEventListener("click", () => {
      const after = line.classList.contains("l01-current");
      line.classList.toggle("l01-current", !after);
      line.nextElementSibling.classList.toggle("l01-current", after);
      const paused = after ? "Paused at line 4" : "Paused at line 3";
      debug.querySelector(".l01-paused").textContent = paused;
      debug.setAttribute("aria-label", "Simulated debugger · " + paused);
      debug.querySelector(".l01-total").textContent = after ? '"666"' : "Unassigned";
      debug.querySelector(".l01-type").textContent = after ? "str" : "";
      step.textContent = after ? "Restart" : "Step Over";
      if (after) note.textContent = 'Line 3 repeated the text three times. Line 4 will print 666 next.';
      else note.replaceChildren(...question);
    });
    debug.querySelector(".l01-actions").hidden = false;
  }
});

// Follow the original delay.py call. Both paths rejoin at the same return value.
document.addEventListener("DOMContentLoaded", () => {
  const demo = document.querySelector("[data-frame-demo]");
  if (!demo) return;
  const caller = demo.querySelector("[data-caller]");
  const helper = demo.querySelector("[data-helper]");
  const story = [
    [6, "Breakpoint", "The caller is about to pass two arguments. Step Into to see where each value goes, or Step Over to see the result."],
    [2, "Inside the helper", "The first argument is 8. In the helper it takes the name delay. The caller still has delay = 9."],
    [7, "Back in the caller", "The comparison 8 > 9 returned False. The helper’s frame is gone and the caller is about to test late."],
    [0, "Finished", "The program printed On time. Both calls have finished and their local variables are gone."],
  ];
  const buttons = demo.querySelectorAll("button");
  const target = {into: 1, over: 2, out: 2, continue: 3, restart: 0};
  function draw(state) {
    const [line, title, note] = story[state];
    demo.querySelector(".l01-paused").textContent = title;
    for (const row of demo.querySelectorAll("[data-at]")) {
      row.classList.toggle("l01-current", Number(row.dataset.at) === line);
    }
    caller.querySelector("span").textContent = ["Active", "Waiting", "Active", "Finished"][state];
    caller.querySelector("[data-late]").textContent = state === 2 ? "False" : "Unassigned";
    helper.querySelector("span").textContent = ["Not called yet", "Active", "Returned", "Finished"][state];
    helper.querySelector(".l01-frame").hidden = state !== 1;
    const empty = helper.querySelector(".l01-inactive");
    empty.hidden = state === 1;
    empty.textContent = ["No frame yet", "", "Returned False", "No active frame"][state];
    caller.querySelector(".l01-frame").hidden = state === 3;
    caller.querySelector(".l01-inactive").hidden = state !== 3;
    caller.classList.toggle("l01-focus", state === 0 || state === 2);
    helper.classList.toggle("l01-focus", state === 1);
    const enabled = [["into", "over"], ["out", "restart"], ["continue", "restart"], ["restart"]][state];
    for (const btn of buttons) btn.disabled = !enabled.includes(btn.dataset.action);
    demo.querySelector('[role="status"]').textContent = note;
  }
  for (const btn of buttons) btn.addEventListener("click", () => {
    draw(target[btn.dataset.action]);
    if (btn.disabled) demo.querySelector("button:enabled").focus({preventScroll: true});
  });
  draw(0);
  demo.querySelector(".l01-actions").hidden = false;
});

// Lesson 2. Highlight the assignments reached for the same input in both programs.
document.addEventListener("DOMContentLoaded", () => {
  const example = document.querySelector("[data-temperature-trace]");
  if (!example) return;
  const buttons = example.querySelectorAll("button");
  const [checks, chain] = example.querySelectorAll(".l02-columns > div");
  const note = example.querySelector('[role="status"]');

  function showAssignments(panel, values) {
    panel.querySelectorAll("code span").forEach(line => {
      const value = line.textContent.match(/label = "(.*)"/)?.[1];
      line.classList.toggle("l02-ran", values.includes(value));
    });
    panel.querySelector(".l02-values").textContent = values.join(" → ");
  }

  function trace(button) {
    const t = Number(button.textContent);
    buttons.forEach(b => b.setAttribute("aria-pressed", String(button === b)));
    const values = ["cool"];
    if (t >= 30) values.push("hot");
    if (t >= 20) values.push("warm");
    showAssignments(checks, values);
    showAssignments(chain, [t >= 30 ? "hot" : t >= 20 ? "warm" : "cool"]);
    note.textContent = "At " + t + "°C, " + (t >= 30
      ? "both tests are true. The second if overwrites “hot” with “warm”. The chain stops at “hot”."
      : t >= 20
        ? "only the second test is true. Both programs finish with “warm”."
        : "both tests are false. The first program keeps “cool”. The chain reaches else.");
  }
  buttons.forEach(b => b.addEventListener("click", () => trace(b)));
  trace(example.querySelector('[aria-pressed="true"]'));
  example.querySelector(".l02-buttons").hidden = false;
});

// Lesson 3. Compare the same retries with the two assignments reversed.
document.addEventListener("DOMContentLoaded", () => {
  const trace = document.querySelector("[data-retry-trace]");
  if (!trace) return;
  const buttons = trace.querySelectorAll("button");
  const panels = trace.querySelectorAll(".l03-pair > div");
  function showRetry(step) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === step)));
    const times = Array.from(panels, (panel, column) => {
      let minute = 0, wait = 1, calculation = "0 minutes elapsed";
      const minutes = [];
      for (let i = 0; i < step; i++) {
        if (column === 1) wait *= 2;
        calculation = minute + " + " + wait + " = " + (minute + wait) + " min";
        minute += wait;
        minutes.push(minute);
        if (column === 0) wait *= 2;
      }
      panel.querySelector(".l03-times b").textContent = minutes.join(" → ") || "—";
      panel.querySelector(".l03-calc").textContent = calculation;
      return minute;
    });
    trace.querySelector('[role="status"]').textContent = step
      ? "Retry " + step + " occurs at minute " + times[0] + " if you advance the clock first, or minute " +
        times[1] + " if you double first. Both now have wait = " + (2 ** step) + "."
      : "Both clocks start at zero. Predict the first retry time for each version.";
  }
  buttons.forEach((button, i) => button.addEventListener("click", () => showRetry(i)));
  showRetry(0);
  trace.querySelector(".l03-actions").hidden = false;
});

// L4: recreate the starting plan on every change, just like rerunning the cell.
document.addEventListener("DOMContentLoaded", () => {
  const demo = document.querySelector("[data-row-map]");
  if (!demo) return;
  const controls = demo.querySelector(".l04-controls");
  const rows = demo.querySelectorAll(".l04-row");
  const operation = demo.querySelector(".l04-operation code");
  const status = demo.querySelector('[role="status"]');

  function render() {
    const deep = controls.querySelector('[data-copy="deep"]').getAttribute("aria-pressed") === "true";
    const edit = controls.querySelector('[data-edit][aria-pressed="true"]').dataset.edit;
    const original = [["A", "B"], ["C", "D"]];
    const draft = deep ? original.map(row => row.slice()) : original.slice();
    const code = ['original = [["A", "B"], ["C", "D"]]',
      deep ? "draft = deepcopy(original)" : "draft = original.copy()"];
    if (edit === "seat") {
      draft[0][1] = "Z";
      code.push('draft[0][1] = "Z"');
    } else if (edit === "row") {
      draft[0] = ["P", "Q"];
      code.push('draft[0] = ["P", "Q"]');
    }
    operation.textContent = code.join("\n");
    rows.forEach((line, i) => {
      const [left, right] = line.querySelectorAll("code");
      const shared = original[i] === draft[i];
      right.hidden = shared;
      for (const [box, row] of [[left, original[i]], [right, draft[i]]]) {
        box.textContent = '["' + row.join('", "') + '"]';
        box.classList.toggle("changed", i === 0 && row[1] !== "B");
      }
    });
    const message = {
      start: deep ? "The plans look equal. Each has its own A–B and C–D rows."
                  : "Both arrows for each index lead to one list. The plans share the A–B row and the C–D row.",
      seat: deep ? "Only the draft shows Z. The original keeps B because the draft has its own first row."
                 : "Both plans show Z. The assignment changed the first row, which they share.",
      row: "Only the draft points to the new P–Q row. The original still points to the A–B row."
    };
    status.textContent = message[edit] + (edit === "start" ? "" :
      deep ? " The two C–D rows are separate too." : " Both plans still share the C–D row.");
  }

  controls.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      for (const option of button.parentElement.querySelectorAll("button")) {
        option.setAttribute("aria-pressed", String(option === button));
      }
      render();
    });
  });
  render();
  controls.hidden = false;
});

// Keep the first example visible for print and when scripts are unavailable.
document.addEventListener("DOMContentLoaded", () => {
  function bindChoices(demo, render) {
    const controls = demo.querySelector(".l04-controls");
    const buttons = controls.querySelectorAll("button");
    function select(index) {
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
      render(index, buttons[index].textContent);
    }
    buttons.forEach((b, i) => b.addEventListener("click", () => select(i)));
    select(0);
    controls.hidden = false;
  }

  const matrix = document.querySelector("[data-matrix]");
  if (matrix) {
    const cells = matrix.querySelectorAll("tbody td");
    const [expression, result, detail] = matrix.querySelector('[role="status"]').children;
    const selections = [
      [[5], "5", "Two integer indices select a single value at row 1, column 2."],
      [[0, 3], "[2, 1]", "All rows, column 0. The row axis remains, so the shape is (2,)."],
      [[3, 4, 5], "[1, 3, 5]", "Row 1, all columns. The column axis remains, so the shape is (3,)."],
      [[1, 4], "[4, 3]", "Column 1 is an integer index. The result has one axis and shape (2,)."],
      [[1, 4], "[[4], [3]]", "The slice 1:2 keeps the column axis. The same values now have shape (2, 1)."]
    ];
    bindChoices(matrix, (index, label) => {
      const [positions, value, explanation] = selections[index];
      cells.forEach((cell, i) => cell.classList.toggle("selected", positions.includes(i)));
      expression.textContent = label;
      result.textContent = value;
      detail.textContent = explanation;
    });
  }

  const widths = document.querySelector("[data-width-demo]");
  if (widths) {
    const caller = widths.querySelector("[data-caller-width]");
    const used = widths.querySelector("[data-used-width]");
    const output = widths.querySelector('[role="status"] code');
    const reason = widths.querySelector('[role="status"] p');
    const explanations = [
      "With 18 characters available, the last word does not fit.",
      "The caller has its own width of 22. Inside summary, DEFAULT_WIDTH still comes from notices.py and equals 18.",
      "The width in notices.py is now 22. All 22 characters fit, so summary returns the complete notice."
    ];
    bindChoices(widths, index => {
      const changed = index === 2;
      caller.textContent = index === 1 ? "DEFAULT_WIDTH = 22" : "No DEFAULT_WIDTH defined";
      used.textContent = changed ? "DEFAULT_WIDTH = 22" : "DEFAULT_WIDTH = 18";
      output.textContent = changed ? "Hall A · West gate closed today" : "Hall A · West gate closed…";
      reason.textContent = explanations[index];
    });
  }

  // L12. Each line selects a complete snapshot so that stepping backward
  // restores both the names and the distances.
  const pens = document.querySelector("[data-pen-trace]");
  if (pens) {
    const cards = pens.querySelectorAll(".pen-object");
    const frames = [
      [0, null, null, "Calling Pen creates one object. The name red refers to Pen 1."],
      [0, 0, null, "The second call creates Pen 2. Both distances are zero, but these are independent objects."],
      [0, 0, 0, "The names red and selected now refer to Pen 1. No third object was created."],
      [6, 0, 0, "The stroke goes to Pen 1. Both red.distance and selected.distance are 6."],
      [8, 0, 0, "Calling draw through red adds 2 to Pen 1. Both names now give a distance of 8."],
      [8, 0, 1, "Only the name selected moves to Pen 2. Its distance is 0. Pen 1 still holds 8."]
    ];
    bindChoices(pens, index => {
      const [red, blue, selected, reason] = frames[index];
      [red, blue].forEach((distance, i) => {
        const card = cards[i];
        card.hidden = distance === null;
        card.querySelector("[data-names]").textContent = card.dataset.pen +
          (selected === i ? ", selected" : "");
        card.querySelector("[data-distance]").textContent = distance;
        card.querySelector(".pen-meter i").style.width = (100 * distance / 8) + "%";
        card.classList.toggle("selected-pen", selected === i);
      });
      pens.querySelector('[role="status"]').textContent = reason;
    });
  }

  const lookup = document.querySelector("[data-pen-lookup]");
  if (lookup) {
    const controls = lookup.querySelector(".l04-controls");
    const [red, blue] = lookup.querySelectorAll("[data-pen]");
    function showStyles() {
      const [base, override] = controls.querySelectorAll('button[aria-pressed="true"]');
      const style = base.dataset.style;
      const own = override.dataset.style;
      lookup.querySelector("[data-class-style]").textContent = 'Pen.style = "' + style + '"';
      lookup.querySelector("[data-own-style]").textContent = own ? '"' + own + '"' : "None set";
      lookup.querySelector("[data-source]").textContent = own ? "blue.style" : "Pen.style";
      blue.classList.toggle("has-override", Boolean(own));
      red.querySelector("i").style.borderTopStyle = style;
      blue.querySelector("i").style.borderTopStyle = own || style;
      lookup.querySelector('[role="status"]').textContent = own
        ? "Red uses the " + style + " class default. Blue finds its own dotted style first."
        : "Both pens read the class default. Both lines are " + style + ".";
    }
    controls.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => {
        for (const other of button.parentElement.querySelectorAll("button")) {
          other.setAttribute("aria-pressed", String(other === button));
        }
        showStyles();
      });
    });
    showStyles();
    controls.hidden = false;
  }

  // L13–18. One comparison per lesson. Each choice restores a complete state.
  const die = document.querySelector("[data-die-demo]");
  if (die) {
    bindChoices(die, index => {
      const shared = index === 0;
      die.querySelector("[data-identity]").textContent = "left.tile is right.tile → " + (shared ? "True" : "False");
      die.querySelector("[data-object]").textContent = shared ? "Die 1" : "Die 2";
      die.querySelector("[data-face]").textContent = shared ? "[5]" : "[3]";
      die.querySelector('[role="status"]').textContent = shared
        ? "The two squares read the same die. Updating Die 1 changes both drawings."
        : "Both dice started at 3. Only Die 1 changed, so the right square still draws [3].";
    });
  }

  const scan = document.querySelector("[data-scan-demo]");
  if (scan) {
    const cases = [
      [8, 8, false, "Each of eight failed searches checks all eight stops."],
      [16, 16, false, "There are twice as many queries and twice as many stops to check per miss. The scan does four times the work."],
      [16, 1, false, "One missing query needs just one pass. Building a new set would also require a pass through the stops."],
      [16, 1, true, "The first stop matches. The scan stops after one comparison. Building the set would still process all 16 stops."]
    ];
    const grid = scan.querySelector(".b2-grid");
    bindChoices(scan, index => {
      const [n, q, hit, reason] = cases[index];
      const width = hit ? 1 : n;
      grid.style.gridTemplateColumns = "repeat(" + width + ", .62em)";
      grid.replaceChildren(...Array.from({length: q * width}, () => document.createElement("i")));
      scan.querySelector("[data-count]").textContent = q + " × " + width + " = " + (q * width);
      scan.querySelector("[data-index]").textContent = n;
      scan.querySelector("[data-requests]").textContent = q;
      scan.querySelector("[data-matches]").textContent = hit ? 1 : 0;
      scan.querySelector('[role="status"]').textContent = reason;
    });
  }

  const sheets = document.querySelector("[data-sheets-demo]");
  if (sheets) {
    const formulas = ["labels // 8 + 1", "labels // 8", "Add one sheet only when labels % 8 is nonzero"];
    const reasons = [
      "Three checks fail. The empty job and both exact fits get an extra sheet.",
      "The exact fits now pass, but both partial sheets disappear. The nine-label test catches the regression.",
      "All five checks pass. The tests exercise empty jobs, partial sheets and exact fits at two different sizes."
    ];
    bindChoices(sheets, index => {
      sheets.querySelector("[data-formula]").textContent = formulas[index];
      for (const row of sheets.querySelectorAll("tbody tr")) {
        const [input, expected, actual, outcome] = row.cells;
        const n = Number(input.textContent);
        const extra = index === 0 || (index === 2 && n % 8 !== 0);
        const value = Math.floor(n / 8) + Number(extra);
        const ok = value === Number(expected.textContent);
        actual.textContent = value;
        outcome.textContent = ok ? "Pass" : "Fail";
        outcome.dataset.pass = String(ok);
      }
      sheets.querySelector('[role="status"]').textContent = reasons[index];
    });
  }

  const playlist = document.querySelector("[data-playlist-demo]");
  if (playlist) {
    bindChoices(playlist, index => {
      const tracks = "Chorus, Intro, Solo" + (index ? ", Encore" : "");
      for (const label of playlist.querySelectorAll("[data-copy], [data-in-place]")) {
        label.textContent = tracks;
      }
      playlist.querySelector('[role="status"]').textContent = index
        ? "Both results now contain Encore. Only b also gains that track because revision returned the original list."
        : "The returned lists have equal contents. Only revision has reordered its input.";
    });
  }

  const gallery = document.querySelector("[data-gallery-demo]");
  if (gallery) {
    const rows = [...gallery.querySelectorAll("tbody tr")];
    const byId = new Map(rows.map(row => [Number(row.cells[1].textContent), row]));
    const orders = [[42, 17, 1], [17, 42, 1], [1, 42, 17], [42, 1, 17]];
    bindChoices(gallery, index => {
      const order = orders[index];
      const body = gallery.querySelector("tbody");
      order.forEach((id, position) => {
        const row = byId.get(id);
        row.cells[0].textContent = position;
        const both = id === 1 && position === 1;
        row.cells[4].textContent = both ? "Both" : id === 1 ? "ID" : position === 1 ? "Position" : "—";
        if (both) row.dataset.match = "both";
        else if (id === 1) row.dataset.match = "id";
        else if (position === 1) row.dataset.match = "pos";
        else delete row.dataset.match;
        body.append(row);
      });
      const name = byId.get(order[1]).cells[2].textContent;
      gallery.querySelector("[data-iloc]").textContent = name;
      gallery.querySelector('[role="status"]').textContent = order[1] === 1
        ? "ID 1 happens to be second. Either lookup gives Textiles, so this order alone would hide a selection mistake."
        : "ID 1 is at position " + order.indexOf(1) + ". Position 1 holds " + name + ", the exhibit with ID " + order[1] + ".";
    });
  }

  const join = document.querySelector("[data-clip-join]");
  if (join) {
    const cells = join.querySelectorAll("tbody td");
    bindChoices(join, index => {
      const corrected = index === 2;
      const left = index === 1;
      join.querySelector("[data-second-rule]").textContent = corrected ? "B → 90 s" : "A → 90 s";
      const rows = corrected
        ? ["45 s", 1, "One match", "90 s", 1, "One match"]
        : ["45 s, 90 s", 2, "Duplicated", "None", left ? 1 : 0, left ? "Missing limit" : "Lost"];
      cells.forEach((field, i) => field.textContent = rows[i]);
      join.querySelector('[role="status"]').textContent = [
        "Output [X, X]. Two rows remain, but the second belongs to the wrong clip.",
        "Output [X, X, Y]. The left join keeps Y with a missing limit. X still appears twice.",
        "Output [X, Y]. Each clip has one limit. Compare the values with the editor’s rules next."
      ][index];
    });
  }

  const diff = document.querySelector("[data-diff-demo]");
  if (diff) {
    const comparisons = [
      [1, 2, "Only the docstring differs between the staging area and the working tree."],
      [0, 1, "Only the return statement is staged. A commit now would still promise a list in the docstring."],
      [0, 2, "Both edits appear here. The working tree includes the staged return change and the unstaged documentation change."]
    ];
    bindChoices(diff, index => {
      const [from, to, reason] = comparisons[index];
      diff.querySelectorAll(".b2-stages > div").forEach((card, i) => {
        card.classList.toggle("b2-from", i === from);
        card.classList.toggle("b2-to", i === to);
        card.querySelector("b").textContent = i === from ? "From" : i === to ? "To" : "Outside comparison";
      });
      diff.querySelectorAll("[data-edit]").forEach(line => {
        line.hidden = line.dataset.edit === "doc" ? index === 1 : index === 0;
      });
      diff.querySelector('[role="status"]').textContent = reason;
    });
  }

  const loop = document.querySelector("[data-pass-demo]");
  if (loop) {
    const [indexLabel, expression, binding] = loop.querySelector(".pass-step").children;
    const panels = loop.querySelectorAll(".pass-values");
    const status = loop.querySelector('[role="status"]');
    bindChoices(loop, (index) => {
      const start = [4, 9, 6];
      const saved = start.slice();
      for (let i = 0; i <= index; i++) saved[i] += 10;
      indexLabel.textContent = "index = " + index;
      expression.textContent = "reading = " + start[index] + " + 10";
      binding.textContent = "reading now holds " + saved[index];
      [start, saved].forEach((values, j) => {
        panels[j].querySelectorAll("b").forEach((slot, i) => {
          slot.classList.toggle("selected", i === index);
          slot.textContent = values[i];
        });
      });
      status.textContent = "After pass " + (index + 1) + ", readings[" + index +
        "] and alias[" + index + "] both give " + start[index] + " in the first run. " +
        "Both give " + saved[index] + " in the second run because it writes to the shared list.";
    });
  }
});

// L6. Each nested list in the diagram is a folder. Record each Python call
// and return separately so students can see a parent resume its search.
document.addEventListener("DOMContentLoaded", () => {
  const demo = document.querySelector("[data-file-search]");
  if (!demo) return;

  const controls = demo.querySelector(".l04-controls");
  const choices = controls.querySelectorAll("[data-target]");
  const root = demo.querySelector(".search-tree > li");
  const stack = demo.querySelector(".search-stack");
  const rows = Array.from(demo.querySelectorAll("li > div"));
  const status = demo.querySelector('[role="status"]');
  const steps = [];
  let position = 0;

  function search(target) {
    steps.length = 0;
    const states = new Map();
    function record(row, state, message) {
      states.set(row, state);
      steps.push({row, message, states: new Map(states)});
    }
    function visit(item) {
      const row = item.firstElementChild;
      const label = row.querySelector("code").textContent;
      const children = item.querySelectorAll(":scope > ul > li");
      const file = label.startsWith('"');
      const task = file ? "Compare this filename with the target." :
        children.length ? "Search the first entry. This call will wait on line 8." :
          "This folder has no children to search.";
      record(row, "Checking", "The call for " + label + " begins. " + task);
      states.set(row, "Waiting");
      if (file) {
        const match = label === JSON.stringify(target);
        record(row, match ? "True" : "False", "On line 3, " + label +
          (match ? " matches. Return True." : " does not match. Return False to the folder that called it."));
        return match;
      }
      if (!children.length) {
        record(row, "False", "The empty folder returns False on line 5. Its parent can now check the next entry.");
        return false;
      }
      for (const child of children) {
        if (visit(child)) {
          record(row, "True", "A child of " + label + " returned True, so line 9 runs. " +
            (item === root ? "The search is complete. Python prints True." : "Return True to the waiting caller."));
          return true;
        }
      }
      record(row, "False", "Every entry in " + label + " returned False, so line 10 runs. " +
        (item === root ? "The search is complete. Python prints False." : "Return False to the waiting caller."));
      return false;
    }
    visit(root);
    choices.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.target === target)));
    show(0);
  }

  function show(index) {
    position = index;
    const step = steps[index];
    const last = index === steps.length - 1;
    for (const row of rows) {
      const state = step.states.get(row) || (last ? "Skipped" : "Unvisited");
      row.querySelector("b").textContent = state;
      row.dataset.state = state;
      row.classList.toggle("current", row === step.row);
    }
    const count = "Step " + (index + 1) + " of " + steps.length;
    controls.querySelector("[data-step]").textContent = count;
    const current = step.row.querySelector("code").textContent;
    const target = controls.querySelector('[data-target][aria-pressed="true"]').dataset.target;
    demo.querySelector(".l04-operation code").textContent =
      'contains_file(' + current + ', "' + target + '")';
    // Map insertion order follows the calls from the root to the current child.
    if (stack) {
      const frames = [];
      for (const [row, state] of step.states) {
        if (state !== "Waiting" && state !== "Checking") continue;
        const frame = document.createElement("li");
        frame.append(row.querySelector("code").cloneNode(true));
        frames.push(frame);
      }
      if (frames.length) {
        frames.at(-1).append(" (top)");
      } else {
        const empty = document.createElement("li");
        empty.textContent = "All search calls have returned.";
        frames.push(empty);
      }
      stack.querySelector("ol").replaceChildren(...frames);
      stack.hidden = false;
    }
    status.textContent = step.message;
    controls.querySelectorAll("[data-move]").forEach(b => {
      b.disabled = ["prev", "start"].includes(b.dataset.move) ? index === 0 : last;
    });
  }

  controls.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.target) search(button.dataset.target);
    else show({start: 0, prev: position - 1, next: position + 1, last: steps.length - 1}[button.dataset.move]);
  });
  search(choices[0].dataset.target);
  controls.hidden = false;
});

// L8. Replaying the visible rows makes forward and backward steps use the same rules.
document.addEventListener("DOMContentLoaded", () => {
  const gate = document.querySelector("[data-gate-trace]");
  if (!gate) return;
  const controls = gate.querySelector(".l04-controls");
  const rows = Array.from(gate.querySelectorAll("tbody tr"));
  const scans = rows.map(row => {
    const [minute, badge, event] = Array.from(row.cells, cell => cell.textContent);
    return [Number(minute), badge, event];
  });
  const dictionary = map =>
    "{" + Array.from(map, ([key, value]) => "'" + key + "': " + value).join(", ") + "}";
  let position = 0;

  function show(count) {
    position = count;
    const entered = new Map();
    const totals = new Map();
    const issues = [];
    let note = "Everyone starts outside. Advance one scan to record the first entry.";
    for (const [minute, badge, event] of scans.slice(0, count)) {
      if (event === "IN" && !entered.has(badge)) {
        entered.set(badge, minute);
        note = badge + " enters at minute " + minute + ". Save the start time. No minutes are added yet.";
      } else if (event === "OUT" && entered.has(badge)) {
        const start = entered.get(badge);
        const duration = minute - start;
        const previous = totals.get(badge) ?? 0;
        entered.delete(badge);
        totals.set(badge, previous + duration);
        note = badge + " leaves. Close the visit and add " + minute + " − " + start + " = " +
          duration + " minutes. The total for " + badge + " is now " + previous + " + " +
          duration + " = " + totals.get(badge) + ".";
      } else {
        issues.push("(" + minute + ", '" + badge + "', '" + event + "')");
        note = event === "IN"
          ? "Duplicate entry for " + badge + ". Flag this scan and keep the entry at minute " + entered.get(badge) + "."
          : "Unmatched exit for " + badge + ". Flag this scan. No visit is open for that badge.";
      }
    }
    rows.forEach((row, i) => {
      if (i === count - 1) row.setAttribute("aria-current", "step");
      else row.removeAttribute("aria-current");
    });
    gate.querySelector("[data-open]").textContent = "entered = " + dictionary(entered);
    gate.querySelector("[data-totals]").textContent = "totals = " + dictionary(totals);
    gate.querySelector("[data-issues]").textContent = "issues = [" + issues.join(", ") + "]";
    gate.querySelector("[data-count]").textContent = "Scan " + count + " of " + scans.length;
    gate.querySelector('[role="status"]').textContent = note;
    controls.querySelectorAll("button").forEach(button => {
      button.disabled = ["start", "prev"].includes(button.dataset.move) ? count === 0 : count === scans.length;
    });
  }

  controls.addEventListener("click", event => {
    const button = event.target.closest("[data-move]");
    if (!button) return;
    show({start: 0, prev: position - 1, next: position + 1, last: scans.length}[button.dataset.move]);
  });
  show(0);
  controls.hidden = false;
});

// Presentation mode is opt-in. Reference chapters use the normal reading view.
document.addEventListener("DOMContentLoaded", () => {
  const article = document.querySelector("article.bd-article");
  const lesson = location.pathname.match(/\/lesson(\d+)\.html$/);
  const bar = document.querySelector(".header-article-items__start .header-article-item");
  if (!lesson || !article?.querySelector("[data-lesson-slides]") || !bar) return;

  const slides = [];
  function collect(section) {
    for (const el of section.children) {
      if (el.matches("section")) {
        collect(el);
        continue;
      }
      if (el.matches("h1,h2,h3,.practice,.experiment") &&
          !["next-lesson", "workspace"].includes(section.id)) {
        const heading = el.querySelector(".admonition-title") || el;
        slides.push({ title: heading.textContent.replace(/#$/, "").trim(), items: [] });
      }
      if (slides.length && !el.matches("script,.toctree-wrapper,.tag_thebe-remove-input-init")) {
        slides.at(-1).items.push(el);
      }
    }
  }
  const root = article.querySelector(":scope > section");
  if (!root) return;
  collect(root);
  if (!slides.length) return;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "lesson-toggle";
  toggle.textContent = "Present";
  toggle.setAttribute("aria-label", "Present");
  toggle.title = "Show one screen at a time";
  toggle.setAttribute("aria-pressed", "false");
  bar.append(toggle);
  const controls = document.createElement("nav");
  controls.className = "lesson-controls";
  controls.setAttribute("aria-label", "Presentation");
  controls.innerHTML = [
    '<span class="lesson-number">CS 212 &nbsp; / &nbsp; Lesson ' + Number(lesson[1]) + '</span>',
    '<button type="button" title="Previous slide (Left arrow)">← Previous</button>',
    '<select aria-label="Go to slide"></select>',
    '<span class="slide-counter" role="status" aria-atomic="true"></span>',
    '<button type="button" title="Next slide (Right arrow)">Next →</button>',
  ].join("");
  const [prev, next] = controls.querySelectorAll("button");
  const jump = controls.querySelector("select");
  slides.forEach(({title}, i) => jump.add(new Option((i + 1) + " · " + title, i)));
  document.body.append(controls);

  let current = -1;
  const page = document.documentElement;
  function fit() {
    if (current < 0) return;
    // Keep a readable lower bound. Small windows and long run outputs can scroll.
    article.style.removeProperty("--slide-size");
    const floor = article.clientWidth < 760 ? 16 : 18;
    let size = Math.round(parseFloat(getComputedStyle(article).fontSize));
    while (article.scrollHeight > article.clientHeight + 1 && size > floor) {
      article.style.setProperty("--slide-size", --size + "px");
    }
  }
  function show(index) {
    if (index < 0 || index >= slides.length) return;
    page.classList.add("lesson-presenting");
    toggle.textContent = "Exit slides";
    toggle.setAttribute("aria-label", "Exit slides");
    toggle.title = "Return to the book (Escape)";
    toggle.setAttribute("aria-pressed", "true");
    current = index;
    slides.forEach(({items}, i) => {
      items.forEach(el => el.classList.toggle("slide-hidden", i !== index));
    });
    jump.selectedIndex = index;
    prev.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    controls.querySelector(".slide-counter").textContent = (index + 1) + " / " + slides.length;
    const url = new URL(location.href);
    url.searchParams.set("slide", index + 1);
    url.hash = "";
    history.replaceState(history.state, "", url);
    article.scrollTop = 0;
    // Thebe can initialize an editor while its screen is hidden.
    slides[index].items.forEach(el => {
      el.querySelectorAll(".CodeMirror").forEach(cm => cm.CodeMirror?.refresh());
    });
    fit();
  }
  function exitSlides() {
    const first = slides[current].items[0];
    current = -1;
    page.classList.remove("lesson-presenting");
    article.style.removeProperty("--slide-size");
    article.querySelectorAll(".slide-hidden").forEach(el => el.classList.remove("slide-hidden"));
    toggle.textContent = "Present";
    toggle.setAttribute("aria-label", "Present");
    toggle.title = "Show one screen at a time";
    toggle.setAttribute("aria-pressed", "false");
    const url = new URL(location.href);
    url.searchParams.delete("slide");
    history.replaceState(history.state, "", url);
    first.scrollIntoView({block: "start", behavior: "instant"});
    toggle.focus({preventScroll: true});
  }
  toggle.addEventListener("click", () => {
    if (current >= 0) return exitSlides();
    const index = slides.findLastIndex(s => s.items[0].getBoundingClientRect().top <= 110);
    show(Math.max(0, index));
  });
  prev.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current + 1));
  jump.addEventListener("change", () => {
    show(jump.selectedIndex);
    jump.blur();
  });
  document.addEventListener("keydown", e => {
    if (current < 0 || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey ||
        e.target.closest("input, textarea, select, [contenteditable], .CodeMirror, .cm-editor, .dropdown-menu")) return;
    if (e.key === "Escape") exitSlides();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
    else if (e.key === "Home") show(0);
    else if (e.key === "End") show(slides.length - 1);
    else return;
    e.preventDefault();
  });
  window.addEventListener("resize", fit);
  document.fonts.ready.then(fit);
  const initial = Number(new URL(location.href).searchParams.get("slide"));
  if (Number.isInteger(initial) && initial > 0) show(initial - 1);
});

// Load Plotly only on chapters with interactive figures. The previews are
// generated by the displayed notebook code, independently of the browser kernel.
document.addEventListener("DOMContentLoaded", async () => {
  for (const demo of document.querySelectorAll("[data-match-demo]")) {
    const input = demo.querySelector("select");
    function compare() {
      const first = Number(input.value);
      const total = first + 4;
      demo.querySelector("[data-first]").textContent = first;
      demo.querySelector("[data-total]").textContent = total + " points";
      demo.querySelector("[role=status]").textContent =
        "The best combination earns " + (32 - total) + " more points.";
    }
    input.addEventListener("change", compare);
    compare();
  }
  const examples = document.querySelectorAll("[data-chart]");
  if (!examples.length) return;
  const library = document.createElement("script");
  library.src = new URL("_static/plotly.min.js", document.baseURI).href;
  const ready = new Promise((resolve, reject) => {
    library.onload = resolve;
    library.onerror = reject;
  });
  document.head.append(library);
  try {
    const embedded = document.getElementById("book-charts");
    // The local review file includes these figures even when fetch is unavailable.
    let charts;
    if (embedded) {
      charts = JSON.parse(embedded.textContent);
    } else {
      const response = await fetch("_static/plot-previews.json");
      if (!response.ok) throw new Error("Chart data unavailable");
      charts = await response.json();
    }
    await ready;
    for (const example of examples) {
      const key = example.dataset.chart;
      const panel = example.querySelector(".plot-view");
      const control = example.querySelector("select");
      const fallback = panel.textContent;
      async function render() {
        // Plotly updates its inputs while drawing. Begin each comparison
        // with fresh copies, so returning to the first option is reversible.
        if (key === "overfit" || key === "building") {
          const model = charts[key];
          const traces = [];
          const layout = {
            height: 370, margin: {l: 60, r: 22, t: 52, b: 92},
            font: {family: "Arial, sans-serif", size: 13, color: "#213650"},
            legend: {orientation: "h", x: .5, xanchor: "center", y: -.27, yanchor: "top"},
            annotations: []
          };
          const axis = {gridcolor: "#e3edf3", zerolinecolor: "#8094a4", fixedrange: true};
          if (key === "overfit") {
            const showValid = control.value === "valid";
            for (const [i, fit] of model.fits.entries()) {
              const suffix = i ? String(i + 1) : "";
              const pane = {xaxis: "x" + suffix, type: "scatter", showlegend: !i};
              const start = i * .345;
              layout["xaxis" + suffix] = {...axis, range: [-14, 38], domain: [start, start + .31],
                tickvals: [-12, 0, 12, 24, 36], title: {text: i === 1 ? "Temperature (°C)" : ""}};
              layout.annotations.push({xref: "paper", yref: "paper", x: start + .155,
                y: 1.02, xanchor: "center", yanchor: "bottom", showarrow: false,
                text: "<b>Degree " + fit.degree + "</b><br>MAE " + fit[control.value].toFixed(2)});
              traces.push({...pane, x: model.grid, y: fit.y, name: "Fit", mode: "lines",
                line: {color: "#156599", width: 2.25}, hovertemplate: "%{x} °C · %{y:.2f} kWh<extra>Fit</extra>"});
              traces.push({...pane, x: model.x, y: model.y, name: "Training", mode: "markers",
                marker: {color: "#163248", size: 6}});
              if (showValid) traces.push({...pane, x: model.v, y: model.observed, mode: "markers",
                name: "Validation", marker: {color: "#be4715", size: 8, symbol: "x"}});
            }
            layout.yaxis = {...axis, range: [-14, 21], title: {text: "Energy (kWh)"}};
          } else {
            layout.margin.t = 22;
            layout.xaxis = {...axis, title: {text: "Elapsed time (hours)"}, range: [0, 6]};
            layout.yaxis = {...axis, title: {text: "Temperature (°C)"}, range: [14, 20.5]};
            for (const [i, y] of model[control.value].entries()) {
              traces.push({x: y.map((_, j) => j / 4), y, name: i ? "Slab" : "Air", type: "scatter",
                mode: "lines", line: {color: i ? "#aa4617" : "#12629b", width: 3, dash: i ? "dash" : "solid"},
                hovertemplate: "%{x} h · %{y:.2f} °C"});
            }
          }
          await Plotly.react(panel, traces, layout, {responsive: true, displayModeBar: false});
          return;
        }
        const {data, layout} = structuredClone(charts[key]);
        const accent = ["#12629b", "#aa4617"];
        if (example.matches(".plot-pair > .book-plot + .book-plot")) accent.reverse();
        data.forEach((trace, i) => {
          trace.marker = {...trace.marker, color: accent[i]};
          if (trace.type === "scatter") {
            trace.marker.size = 11;
            trace.line = {...trace.line, width: 2.5, color: accent[i]};
          }
        });
        if (key === "wind") data[0].mode = control.value;
        if (key === "sites") layout.yaxis.range = [Number(control.value), 30];
        if (key === "groups") layout.barmode = control.value;
        if (key === "sessions" && control.value === "median") {
          data[1].y = [8, 8, 8];
          data[1].name = "Median session rate";
        }
        const title = layout.title?.text;
        layout.margin = {l: 68, r: 26, t: title ? 68 : 24, b: 62};
        const compact = example.closest(".plot-pair");
        layout.height = compact ? 270 : 370;
        if (compact) layout.margin = {l: 62, r: 20, t: 20, b: 65};
        layout.font = {family: "Arial, sans-serif", size: 14, color: "#213650"};
        if (compact) layout.font.size = 13;
        layout.legend = {orientation: "h", x: 0, y: -0.26, yanchor: "top"};
        layout.showlegend = data.length > 1;
        if (title) layout.title = {text: title, x: 0.085, xanchor: "left"};
        for (const axis of [layout.xaxis, layout.yaxis]) {
          Object.assign(axis, {automargin: true, gridcolor: "#dbe6ee"});
        }
        await Plotly.react(panel, data, layout, {responsive: true, displayModeBar: false});
      }
      try {
        panel.textContent = "";
        await render();
        if (control) {
          control.addEventListener("change", render);
          control.closest("label").classList.add("plot-ready");
        }
        new ResizeObserver(() => {
          if (panel.offsetWidth > 0) Plotly.Plots.resize(panel);
        }).observe(example);
      } catch (error) {
        panel.textContent = fallback;
        console.error("Could not show chart", key, error);
      }
    }
  } catch (error) {
    console.error("Could not load the course chart previews", error);
  }
});

// One input edit and one changed result. Keep the readable walkthrough for
// print and no-script use. See templates/teachbook-interaction.md.
document.addEventListener("DOMContentLoaded", () => {
  for (const demo of document.querySelectorAll(".predict-change")) {
    try {
      enhance(demo);
    } catch (error) {
      console.warn("Cannot prepare prediction exercise", demo.id, error);
    }
  }

  function enhance(demo) {
    const source = demo.querySelector(".predict-source");
    const inputs = source.querySelector("[data-inputs]");
    const results = source.querySelector("[data-measures]");
    const measures = [...results.tBodies[0].rows];
    const columns = [...inputs.tHead.rows[0].cells].map(c => c.textContent.trim());
    const steps = [];
    const table = inputs.cloneNode(true);
    let before = measures.map(row => row.cells[2].textContent.trim());

    // Each step owns its comparison. Previous and Start over never depend on click history.
    for (const edit of source.querySelectorAll("[data-edits] > li")) {
      const {row, column, value, add} = edit.dataset;
      const after = edit.dataset.after.trim().split(/\s+/);
      const changed = before.map((v, i) => i).filter(i => before[i] !== after[i]);
      if (before.length !== after.length || changed.length !== 1) {
        throw Error("Each edit must change exactly one result.");
      }
      const body = table.tBodies[0];
      const snapshot = table.cloneNode(true);
      if (add) {
        const values = JSON.parse(add);
        if (values.length !== columns.length) throw Error("Check the new row.");
        const tr = body.insertRow();
        values.forEach((text, i) => {
          const cell = document.createElement(i ? "td" : "th");
          if (!i) cell.scope = "row";
          cell.textContent = text;
          tr.append(cell);
        });
        const added = tr.cloneNode(true);
        added.className = "pc-edit";
        added.cells[0].append(" (new)");
        snapshot.tBodies[0].append(added);
      } else {
        const tr = [...body.rows].find(r => r.cells[0].textContent.trim() === row);
        const cell = tr.cells[columns.indexOf(column)];
        const display = snapshot.rows[tr.rowIndex].cells[cell.cellIndex];
        const old = document.createElement("span");
        old.textContent = cell.textContent;
        const arrow = document.createElement("span");
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = " → ";
        const to = document.createElement("span");
        to.className = "visually-hidden";
        to.textContent = " changes to ";
        old.append(arrow, to);
        display.replaceChildren(old, value);
        display.className = "pc-edit";
        cell.textContent = value;
      }
      steps.push({table: snapshot, before, after, changed: changed[0],
        prompt: edit.querySelector("strong").textContent,
        reason: edit.querySelector("span").cloneNode(true)});
      before = after;
    }

    if (!demo.id || !steps.length || measures.length < 2) throw Error("Check the exercise ID, edits and choices.");
    const ui = document.createElement("div");
    ui.className = "predict-ui";
    ui.innerHTML = `
      <div class="pc-top">
        <span class="pc-step"></span><progress aria-hidden="true"></progress>
        <button type="button" class="pc-reset">Start over</button>
      </div>
      <div class="pc-prompt" tabindex="-1"></div>
      <div class="pc-input"></div>
      <fieldset>
        <legend></legend>
        <div class="pc-line pc-head" aria-hidden="true"><span class="pc-titles"><span></span><span></span></span><span>Before</span><span>After</span></div>
        <div class="pc-choices"></div>
      </fieldset>
      <div class="pc-feedback" role="status" aria-atomic="true"></div>
      <div class="pc-actions">
        <button type="button" class="pc-back">Previous</button>
        <button type="button" class="pc-action">Show result</button>
      </div>`;
    const find = selector => ui.querySelector(selector);
    const progress = find("progress");
    const prompt = find(".pc-prompt");
    const feedback = find(".pc-feedback");
    const action = find(".pc-action");
    progress.max = steps.length;
    ui.querySelectorAll(".pc-titles > span").forEach((el, i) => {
      el.textContent = results.tHead.rows[0].cells[i].textContent;
    });
    find("legend").textContent = source.querySelector("[data-question]").textContent;
    let index, shown;
    const options = measures.map(row => {
      const label = document.createElement("label");
      label.className = "pc-line";
      label.innerHTML = `<input type="radio"><span class="pc-code"><code></code><code></code></span>
        <span><span class="visually-hidden">Before </span><b></b></span>
        <span><span class="visually-hidden">After </span><b></b></span>`;
      const radio = label.querySelector("input");
      radio.name = "predict-" + demo.id;
      radio.onchange = () => { action.textContent = "Check prediction"; };
      label.querySelectorAll("code").forEach((code, i) => code.textContent = row.cells[i].textContent);
      find(".pc-choices").append(label);
      return {label, radio, cells: label.querySelectorAll("b")};
    });

    function present(i, focus = true) {
      index = i;
      shown = false;
      const step = steps[i];
      progress.value = i + 1;
      const context = demo.dataset.context ? demo.dataset.context + " · " : "";
      find(".pc-step").textContent = context + "Change " + (i + 1) + " of " + steps.length;
      prompt.textContent = step.prompt;
      find(".pc-input").replaceChildren(step.table);
      options.forEach(({label, radio, cells}, j) => {
        radio.disabled = radio.checked = false;
        label.classList.remove("pc-changed");
        cells[0].textContent = step.before[j];
        cells[1].textContent = "?";
      });
      feedback.replaceChildren();
      find(".pc-back").disabled = !i;
      action.textContent = "Show result";
      if (focus) {
        prompt.focus({preventScroll: true});
        if (prompt.getBoundingClientRect().top < 72) demo.scrollIntoView({block: "start"});
      }
    }

    find(".pc-reset").onclick = () => present(0);
    find(".pc-back").onclick = () => present(index - 1);
    action.onclick = () => {
      if (shown) return present((index + 1) % steps.length);
      const step = steps[index];
      const guess = options.findIndex(o => o.radio.checked);
      options.forEach(({label, radio, cells}, j) => {
        radio.disabled = true;
        cells[1].textContent = step.after[j];
        label.classList.toggle("pc-changed", j === step.changed);
      });
      const lead = document.createElement("strong");
      if (guess < 0) lead.textContent = "Why it changes. ";
      else if (guess === step.changed) lead.textContent = "Correct. ";
      else lead.textContent = "The value of " + measures[guess].cells[0].textContent + " stays at " + step.before[guess] + ". ";
      feedback.replaceChildren(lead, step.reason);
      action.textContent = index + 1 === steps.length ? "Try again" : "Next change →";
      shown = true;
      if (action.getBoundingClientRect().bottom > window.innerHeight) {
        action.scrollIntoView({block: "nearest"});
      }
    };
    present(0, false);
    demo.append(ui);
    demo.classList.add("pc-ready");
  }
});
