// 1. ඔබගේ Firebase Config මෙතනට දාන්න
const firebaseConfig = {
    apiKey: "AIzaSyCDqryDjXE4mipP-sAxhEsX_j9-mr2gli0",
    authDomain: "garage-lk-c27a9.firebaseapp.com",
    projectId: "garage-lk-c27a9",
    storageBucket: "garage-lk-c27a9.firebasestorage.app",
    messagingSenderId: "974892352940",
    appId: "1:974892352940:web:860ae44797ab1b976f6609",
    measurementId: "G-LKS8DCNZ1L"
};

// Firebase ආරම්භ කිරීම
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const auth = firebase.auth();

// දැනටමත් ලොග් වී ඇත්නම් කෙලින්ම Dashboard එකට යැවීම
auth.onAuthStateChanged((user) => {
    if (user) {
        window.location.href = "dashboard.html";
    }
});

// ලොගින් ෆෝම් එක සබ්මිට් කිරීම
const loginForm = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');
const errorMessage = document.getElementById('errorMessage');

loginForm.addEventListener('submit', (e) => {
    e.preventDefault(); // පිටුව රීලෝඩ් වීම වැළැක්වීම

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    loginBtn.innerHTML = "Logging in...";
    loginBtn.disabled = true;
    errorMessage.style.color = "#ef4444";
    errorMessage.innerHTML = "";

    // Firebase හරහා ලොග් වීම
    auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            // සාර්ථකව ලොග් වුවහොත්
            loginBtn.innerHTML = "Success!";
            loginBtn.style.background = "#2ecc71";
            window.location.href = "dashboard.html";
        })
        .catch((error) => {
            // දෝෂයක් මතු වුවහොත්
            loginBtn.innerHTML = "Login to Dashboard";
            loginBtn.disabled = false;
            errorMessage.style.color = "#ef4444";

            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
                errorMessage.innerHTML = "ඊමේල් ලිපිනය හෝ මුරපදය වැරදියි!";
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage.innerHTML = "උත්සාහයන් වැඩියි! කරුණාකර මද වේලාවකින් නැවත උත්සාහ කරන්න.";
            } else {
                errorMessage.innerHTML = error.message;
            }
        });
});

// Show / Hide Password Toggle
const togglePassword = document.getElementById('togglePassword');
const passwordInput = document.getElementById('password');

if (togglePassword && passwordInput) {
    togglePassword.addEventListener('click', function () {
        // Password එක සහ Text එක අතර මාරු කිරීම
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);

        // අයිකනය (fa-eye සහ fa-eye-slash) අතර මාරු කිරීම
        this.classList.toggle('fa-eye');
        this.classList.toggle('fa-eye-slash');
    });
}

// Forgot Password (Password Reset Email)
const forgotPasswordLink = document.getElementById('forgotPasswordLink');
if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();

        if (!email) {
            errorMessage.style.color = "#ef4444";
            errorMessage.innerHTML = "කරුණාකර පළමුව ඔබගේ ඊමේල් ලිපිනය ඇතුළත් කරන්න.";
            return;
        }

        auth.sendPasswordResetEmail(email)
            .then(() => {
                errorMessage.style.color = "#2ecc71";
                errorMessage.innerHTML = "මුරපදය වෙනස් කිරීමේ ලින්ක් එක ඔබගේ ඊමේල් ගිණුමට යවන ලදී!";
            })
            .catch((error) => {
                errorMessage.style.color = "#ef4444";
                errorMessage.innerHTML = "දෝෂයක්: " + error.message;
            });
    });
}
