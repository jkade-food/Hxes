let createClient;
let supabaseImportError = null;
try {
  ({ createClient } = await import("https://esm.sh/@supabase/supabase-js@2"));
} catch (error) {
  supabaseImportError = error;
}

const config = window.GSLABX_SUPABASE;
const status = document.querySelector("#connection-status");
const authStatus = document.querySelector("#auth-status");
const authForm = document.querySelector("#auth-form");
const displayName = document.querySelector("#display-name");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const signOutButton = document.querySelector("#sign-out");
const createAccountButton = document.querySelector("#create-account");
const signInButton = document.querySelector("#sign-in");
const marketplace = document.querySelector("#marketplace");
const creatorList = document.querySelector("#creator-list");
const creatorEmpty = document.querySelector("#creator-empty");
const inboxSection = document.querySelector("#inbox-section");
const inbox = document.querySelector("#inbox");
const refreshInboxButton = document.querySelector("#refresh-inbox");
const previewDialog = document.querySelector("#preview-dialog");
const previewHostName = document.querySelector("#preview-host-name");
const giftStatus = document.querySelector("#gift-status");

document.querySelectorAll("[data-host]").forEach((button) => {
  button.addEventListener("click", () => {
    previewHostName.textContent = `${button.dataset.host} · AI host`;
    giftStatus.textContent = "";
    previewDialog.showModal();
  });
});

document.querySelectorAll("[data-gift]").forEach((button) => {
  button.addEventListener("click", () => {
    giftStatus.textContent = `${button.dataset.gift} effect preview only—no gift was sent and no money was charged.`;
  });
});

document.querySelector("#close-preview").addEventListener("click", () => {
  previewDialog.close();
});

let supabase = null;
let currentUser = null;
let ageVerified = false;

function showError(target, error, fallback) {
  console.error(error);
  target.textContent = error?.message ?? fallback;
}

function setAccountState(user, verified = false) {
  currentUser = user;
  ageVerified = verified;
  signOutButton.hidden = !user;
  displayName.closest("label").hidden = Boolean(user);
  createAccountButton.hidden = Boolean(user);
  signInButton.hidden = Boolean(user);
  if (!user) {
    marketplace.hidden = true;
    inboxSection.hidden = true;
    return;
  }
  if (!verified) {
    marketplace.hidden = true;
    inboxSection.hidden = true;
    status.textContent = `Signed in as ${user.email}. Adult identity verification is required before browsing or booking.`;
    return;
  }
  marketplace.hidden = false;
  status.textContent = `Signed in as ${user.email}. Your account is verified for this service.`;
}

async function loadProfile(user) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, is_adult_verified")
    .eq("id", user.id)
    .single();
  if (error) throw error;
  setAccountState(user, data.is_adult_verified);
  if (data.is_adult_verified) {
    await Promise.all([loadCreators(), loadCreatorRequests()]);
  }
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function loadCreators() {
  const { data, error } = await supabase
    .from("creator_profiles")
    .select("id, display_name, bio, rate_coins")
    .eq("is_listed", true)
    .order("created_at", { ascending: false });
  if (error) throw error;

  creatorList.replaceChildren();
  creatorEmpty.hidden = data.length > 0;
  for (const creator of data) {
    const card = element("article", "creator");
    card.append(element("h3", "", creator.display_name));
    card.append(element("p", "", creator.bio));
    card.append(element("div", "price", `${creator.rate_coins} demo rate coins · per 10 minutes`));

    const form = element("form", "booking-form");
    const label = element("label", "", "Booking request message (do not include contact details)");
    const message = element("textarea");
    message.maxLength = 500;
    message.required = true;
    message.placeholder = "Introduce yourself and suggest a time...";
    const submit = element("button", "btn primary", "Send booking request");
    submit.type = "submit";
    label.append(message);
    form.append(label, submit);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      submit.disabled = true;
      try {
        const { error: insertError } = await supabase.from("bookings").insert({
          customer_id: currentUser.id,
          creator_id: creator.id,
          message: message.value.trim()
        });
        if (insertError) throw insertError;
        form.replaceWith(element("p", "status", "Request sent. The creator must confirm it; this does not charge you or reserve a time."));
      } catch (error) {
        showError(authStatus, error, "Could not send booking request.");
        submit.disabled = false;
      }
    });
    card.append(form);
    creatorList.append(card);
  }
}

async function loadCreatorRequests() {
  if (!currentUser || !ageVerified) return;
  const { data, error } = await supabase
    .from("bookings")
    .select("id, message, requested_at, creator_profiles!inner(display_name, owner_id)")
    .eq("creator_profiles.owner_id", currentUser.id)
    .order("requested_at", { ascending: false });
  if (error) throw error;

  inbox.replaceChildren();
  inboxSection.hidden = data.length === 0;
  for (const booking of data) {
    const item = element("article", "booking");
    item.append(element("strong", "", `For ${booking.creator_profiles.display_name}`));
    item.append(element("p", "", booking.message));
    const time = element("time", "", new Date(booking.requested_at).toLocaleString());
    time.dateTime = booking.requested_at;
    item.append(time);
    inbox.append(item);
  }
}

if (supabaseImportError) {
  console.error(supabaseImportError);
  authForm.querySelectorAll("input, button").forEach((control) => { control.disabled = true; });
  status.textContent = "Could not load the account service. Check your connection and reload; the AI room previews remain available.";
} else if (!config?.url || !config?.anonKey) {
  authForm.querySelectorAll("input, button").forEach((control) => { control.disabled = true; });
  status.textContent = "Setup needed: add your Supabase project URL and anon/publishable key in index.html. Follow the README; never use the service-role key here.";
} else {
  supabase = createClient(config.url, config.anonKey);
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) showError(status, error, "Could not check sign-in status.");
  else if (session) {
    try { await loadProfile(session.user); }
    catch (profileError) { showError(status, profileError, "Could not load your account profile."); }
  } else {
    status.textContent = "Connected. Create an account or sign in. Creator browsing and bookings require completed adult verification.";
  }

  supabase.auth.onAuthStateChange((_event, sessionState) => {
    if (!sessionState) {
      setAccountState(null);
      status.textContent = "Signed out.";
      return;
    }
    queueMicrotask(async () => {
      try { await loadProfile(sessionState.user); }
      catch (profileError) { showError(status, profileError, "Could not load your account profile."); }
    });
  });

  createAccountButton.addEventListener("click", async () => {
    authStatus.textContent = "";
    const name = displayName.value.trim();
    if (!name) { authStatus.textContent = "Enter a display name."; return; }
    createAccountButton.disabled = true;
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: emailInput.value.trim(),
        password: passwordInput.value,
        options: { data: { display_name: name }, emailRedirectTo: window.location.href }
      });
      if (signUpError) throw signUpError;
      authStatus.textContent = data.session
        ? "Account created. Check your email and complete adult verification before using marketplace features."
        : "Account created. Check your email to confirm the address, then sign in. Adult verification is still required.";
    } catch (error) {
      showError(authStatus, error, "Could not create account.");
    } finally { createAccountButton.disabled = false; }
  });

  authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    authStatus.textContent = "";
    signInButton.disabled = true;
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: emailInput.value.trim(),
        password: passwordInput.value
      });
      if (signInError) throw signInError;
    } catch (error) {
      showError(authStatus, error, "Could not sign in.");
    } finally { signInButton.disabled = false; }
  });

  signOutButton.addEventListener("click", async () => {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) showError(authStatus, signOutError, "Could not sign out.");
  });

  refreshInboxButton.addEventListener("click", async () => {
    try { await loadCreatorRequests(); }
    catch (error) { showError(authStatus, error, "Could not load booking requests."); }
  });
}
