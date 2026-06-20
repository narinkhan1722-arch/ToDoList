const username = document.getElementById("u");
const password = document.getElementById("p");
const button = document.getElementsByTagName("button")[0];

button.addEventListener("click", (e) => {
  e.preventDefault();

  if (username.value === "" || password.value === "") {
    alert("Please fill out all fields!");
    return;
  }

  const user = JSON.parse(localStorage.getItem("newUser"));

  if (!user) {
    alert("No account found!");
    return;
  }

  if (
    username.value !== user[0] ||
    password.value !== user[2]
  ) {
    alert("Invalid username or password!");
    return;
  }

  alert("Login successful!");
  window.location.href = "../Website/todolist.html";
});