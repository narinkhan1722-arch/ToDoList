const form = document.querySelector(".form");
const username = document.querySelector("#u");
const email = document.querySelector("#e");
const password = document.querySelector("#p");
const confirmPassword = document.querySelector("#cp");
const button = document.getElementsByTagName("button")[0];

function checks() {
  if (
    username.value === "" ||
    email.value === "" ||
    password.value === "" ||
    confirmPassword.value === ""
  ) {
    alert("Please fill out all fields!");
    return;
  }

  if (password.value.length < 8) {
    alert("Password must be at least 8 characters long!");
    return;
  }

  if (password.value !== confirmPassword.value) {
    alert("Passwords do not match!");
    return;
  }
}

function handleSignup(e) {
  e.preventDefault();

  checks();
  
  localStorage.setItem(
    "newUser",
    JSON.stringify([
      username.value,
      email.value,
      password.value
    ])
  );

  alert("Signup successful!");
  window.location.href = "../Website/todolist.html";
}

form.addEventListener("submit", handleSignup);