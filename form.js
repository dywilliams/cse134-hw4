/*
 * Name: Dylan Williams
 * Repository: https://github.com/dywilliams/cse134-hw4
 * Progressive enhancement for form-with-js.html:
 * - Constraint Validation API custom messages
 * - Real-time remaining character counter with warning and limit states
 * - Failed submission error history serialized to hidden form-errors field
 */

const form = document.querySelector("#contact-form");

if (form) {
  const nameInput = document.querySelector("#name");
  const emailInput = document.querySelector("#email");
  const commentsInput = document.querySelector("#comments");

  const nameErrorEl = document.querySelector("#name-error");
  const emailErrorEl = document.querySelector("#email-error");
  const commentsErrorEl = document.querySelector("#comments-error");

  const infoBox = document.querySelector("#form-info");
  const errorBox = document.querySelector("#form-errors");
  const formErrorsHiddenInput = document.querySelector("#form-errors-input");

  const fields = [
    { input: nameInput, errorEl: nameErrorEl, label: "Name" },
    { input: emailInput, errorEl: emailErrorEl, label: "Email" },
    { input: commentsInput, errorEl: commentsErrorEl, label: "Comments" }
  ];

  // Reveal JS-dependent feedback elements now that JavaScript is running
  infoBox.hidden = false;
  errorBox.hidden = false;
  fields.forEach(({ errorEl }) => {
    errorEl.hidden = false;
  });

  // Tracks which fields have been edited/blurred so premature errors do not appear
  const touchedFields = new Set();

  // Persistent history of validation errors from failed submission attempts
  const form_errors = [];

  // Deduplicates invalid events fired within a single submission attempt
  const recordedThisAttempt = new Set();
  let resetTimerId = null;

  function getValidationMessage(input) {
    // Clear any prior custom message before reading native validity flags
    input.setCustomValidity("");
    const v = input.validity;

    if (input.id === "name") {
      if (v.valueMissing) {
        return "Name is required. Please enter your name (1 to 100 characters).";
      }
      if (v.tooShort) {
        return `Name must be at least ${input.minLength} character.`;
      }
      if (v.tooLong) {
        return `Name cannot exceed ${input.maxLength} characters.`;
      }
    }

    if (input.id === "email") {
      if (v.valueMissing) {
        return "Email is required. Please enter an email address such as name@example.com.";
      }
      if (v.typeMismatch) {
        return "Please enter a valid email address containing '@' and a domain (for example, name@example.com).";
      }
    }

    if (input.id === "comments") {
      if (v.valueMissing) {
        return "Comments are required. Please enter at least 10 characters.";
      }
      if (v.tooShort) {
        const currentLen = input.value.length;
        return `Comments must be at least ${input.minLength} characters (currently ${currentLen}).`;
      }
      if (v.tooLong) {
        return `Comments cannot exceed ${input.maxLength} characters.`;
      }
    }

    if (!v.valid) {
      return input.validationMessage || "Please check this field.";
    }

    return "";
  }

  function validateField(fieldObj) {
    const { input, errorEl } = fieldObj;
    const message = getValidationMessage(input);
    input.setCustomValidity(message);
    errorEl.textContent = message;
    return message;
  }

  function renderErrorSummary() {
    const activeErrors = [];

    fields.forEach(({ input, errorEl, label }) => {
      if (errorEl.textContent) {
        activeErrors.push({ fieldId: input.id, label, message: errorEl.textContent });
      }
    });

    if (activeErrors.length === 0) {
      errorBox.innerHTML = "";
      return;
    }

    const heading = document.createElement("strong");
    heading.textContent = "Please fix the following before submitting:";

    const list = document.createElement("ul");
    activeErrors.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `${item.label}: ${item.message}`;
      list.appendChild(li);
    });

    errorBox.innerHTML = "";
    errorBox.appendChild(heading);
    errorBox.appendChild(list);
  }

  function updateCharacterCounter() {
    const max = commentsInput.maxLength > 0 ? commentsInput.maxLength : 1000;
    const used = commentsInput.value.length;
    const remaining = max - used;
    const warningThreshold = 100;

    infoBox.classList.remove("is-warning", "is-limit");

    if (remaining === 0) {
      infoBox.classList.add("is-limit");
      infoBox.textContent = `0 characters remaining — maximum limit of ${max} characters reached.`;
    } else if (remaining <= warningThreshold) {
      infoBox.classList.add("is-warning");
      infoBox.textContent = `Warning: ${remaining} character${remaining === 1 ? "" : "s"} remaining out of ${max}.`;
    } else {
      infoBox.textContent = `${remaining} characters remaining (limit: ${max}).`;
    }
  }

  // Attach blur and input listeners for interactive feedback without polluting form_errors
  fields.forEach((fieldObj) => {
    const { input } = fieldObj;

    input.addEventListener("blur", () => {
      if (input.value.length > 0 || touchedFields.has(input.id)) {
        touchedFields.add(input.id);
        validateField(fieldObj);
        renderErrorSummary();
      }
    });

    input.addEventListener("input", () => {
      if (input.id === "comments") {
        updateCharacterCounter();
      }
      if (touchedFields.has(input.id)) {
        validateField(fieldObj);
        renderErrorSummary();
      }
    });
  });

  // Capturing 'invalid' listener runs only when the browser attempts submission
  // (whether triggered by clicking the Submit button or pressing Enter in a field)
  form.addEventListener(
    "invalid",
    (event) => {
      const target = event.target;
      const fieldObj = fields.find((f) => f.input === target);
      if (!fieldObj) {
        return;
      }

      touchedFields.add(target.id);
      const message = validateField(fieldObj);
      renderErrorSummary();

      if (!recordedThisAttempt.has(target.id)) {
        recordedThisAttempt.add(target.id);
        // Record only field name and error description (never user input values)
        form_errors.push({
          field: target.name,
          error: message
        });
      }

      clearTimeout(resetTimerId);
      resetTimerId = setTimeout(() => {
        recordedThisAttempt.clear();
      }, 0);
    },
    true
  );

  // Serialize accumulated error history immediately before a valid submission
  form.addEventListener("submit", () => {
    formErrorsHiddenInput.value = JSON.stringify(form_errors);
  });

  // Initialize character counter display on page load
  updateCharacterCounter();
}