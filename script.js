// ==========================================
// PUSH NOTIFICATIONS & SERVICE WORKER
// ==========================================
if ('Notification' in window && 'serviceWorker' in navigator) {
    // 1. Notification සඳහා අවසර ඉල්ලීම
    Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
            console.log("Notifications සඳහා අවසර ලැබුණා!");

            // 2. Service Worker එක ලියාපදිංචි කිරීම
            navigator.serviceWorker.register('./sw.js')
                .then(reg => console.log("Service Worker සාර්ථකයි!", reg))
                .catch(err => console.error("Service Worker දෝෂයක්:", err));
        } else {
            console.log("Notifications සඳහා අවසර ලබා දුන්නේ නැත.");
        }
    });
}

// ටෙස්ට් කිරීම සඳහා Notification එකක් යවන Function එක
window.sendTestNotification = function () {
    if (Notification.permission === 'granted') {
        navigator.serviceWorker.ready.then(reg => {
            reg.showNotification('Garage.lk 🔴', {
                body: 'අලුත් ඉල්ලීමක්! පාරිභෝගිකයෙකුට කාර්මිකයෙකු අවශ්‍ය වී ඇත.',
                icon: 'https://cdn-icons-png.flaticon.com/512/198/198111.png',
                vibrate: [200, 100, 200, 100, 200],
            });
        });
    } else {
        alert("කරුණාකර Notifications සඳහා Allow කරන්න.");
    }
};

// ==========================================
// 0. FIREBASE DATABASE CONNECTION
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyCDqryDjXE4mipP-sAxhEsX_j9-mr2gli0",
    authDomain: "garage-lk-c27a9.firebaseapp.com",
    projectId: "garage-lk-c27a9",
    storageBucket: "garage-lk-c27a9.firebasestorage.app",
    messagingSenderId: "974892352940",
    appId: "1:974892352940:web:860ae44797ab1b976f6609",
    measurementId: "G-LKS8DCNZ1L"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth(); // Auth එක initialize කිරීම (අත්‍යවශ්‍යයි)

// ==========================================
// 1. HOME PAGE SERVICE CARDS SELECTION
// ==========================================
function toggleService(card) {
    const checkbox = card.querySelector('input[type="checkbox"]');
    checkbox.checked = !checkbox.checked;
    if (checkbox.checked) {
        card.classList.add('selected');
    } else {
        card.classList.remove('selected');
    }
}

// ==========================================
// 2. DARK / LIGHT THEME TOGGLE
// ==========================================
const themeToggleBtn = document.getElementById('themeToggleBtn');

// පිටුව ලෝඩ් වන විට කලින් සේව් කර තිබූ theme එක පරීක්ෂා කිරීම
if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light-mode');
}

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-mode');
        
        // වත්මන් තත්ත්වය localStorage හි සුරැකීම
        if (document.body.classList.contains('light-mode')) {
            localStorage.setItem('theme', 'light');
        } else {
            localStorage.setItem('theme', 'dark');
        }
    });
}



// ==========================================
// 3. LOGIN / SIGN UP MODAL LOGIC
// ==========================================
const loginBtn = document.getElementById('loginBtn');
const authModal = document.getElementById('authModal');
const closeModal = document.getElementById('closeModal');
const signInTabBtn = document.getElementById('signInTabBtn');
const signUpTabBtn = document.getElementById('signUpTabBtn');
const signInForm = document.getElementById('signInForm');
const signUpForm = document.getElementById('signUpForm');

if (loginBtn && authModal) loginBtn.addEventListener('click', () => authModal.classList.add('active'));
if (closeModal) closeModal.addEventListener('click', () => authModal.classList.remove('active'));
if (authModal) { authModal.addEventListener('click', (e) => { if (e.target === authModal) authModal.classList.remove('active'); }); }
if (signInTabBtn && signUpTabBtn) {
    signInTabBtn.addEventListener('click', () => {
        signInTabBtn.classList.add('active'); signUpTabBtn.classList.remove('active');
        signInForm.style.display = 'block'; signUpForm.style.display = 'none';
    });
    signUpTabBtn.addEventListener('click', () => {
        signUpTabBtn.classList.add('active'); signInTabBtn.classList.remove('active');
        signUpForm.style.display = 'block'; signInForm.style.display = 'none';
    });
}

if (signInForm) {
    signInForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const email = document.getElementById('modalSignInEmail')?.value.trim();
        const password = document.getElementById('modalSignInPassword')?.value;
        const submitButton = signInForm.querySelector('.submit-btn');
        if (!email || !password) return;

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = 'Signing in...';
        }
        auth.signInWithEmailAndPassword(email, password)
            .then(() => {
                window.location.href = 'dashboard.html';
            })
            .catch((error) => {
                alert(error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password'
                    ? 'The email or password is incorrect.'
                    : error.message);
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = 'SIGN IN';
                }
            });
    });
}

if (signUpForm) {
    signUpForm.addEventListener('submit', (event) => {
        event.preventDefault();
        window.location.href = 'register.html';
    });
}

// ==========================================
// 4. GARAGE REGISTRATION (register.html)
// ==========================================
const registerGarageForm = document.getElementById('registerGarageForm');
if (registerGarageForm) {
    registerGarageForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const gName = document.querySelector('input[placeholder="Enter garage name"]').value;
        const gPhone = document.querySelector('input[placeholder="Enter contact number"]').value;
        const gEmail = document.getElementById('garageEmail').value;
        const gPassword = document.getElementById('garagePassword').value;

        // Confirm Password එක ලබා ගැනීම
        const confirmPassInput = document.getElementById('garageConfirmPassword');
        const gConfirmPassword = confirmPassInput ? confirmPassInput.value : "";

        if (!gEmail) { alert("කරුණාකර ඔබගේ ඊමේල් ලිපිනය ඇතුළත් කරන්න."); return; }
        if (gPassword.length < 6) { alert("මුරපදය අකුරු/ඉලක්කම් 6කට වඩා වැඩි විය යුතුය."); return; }

        // මුරපද දෙක ගැලපෙනවද බැලීම
        if (confirmPassInput && gPassword !== gConfirmPassword) {
            alert("ඔබ ඇතුළත් කළ මුරපදයන් (Passwords) එකිනෙකට නොගැලපේ!");
            return;
        }

        const locCoords = document.getElementById('locationCoordinates').value;
        if (!locCoords) { alert("කරුණාකර සිතියමේ ඔබගේ ස්ථානය ලකුණු කරන්න."); return; }
        const coordsArray = locCoords.split(',');

        const selectedRegServices = [];
        document.querySelectorAll('.reg-srv-btn.active').forEach(btn => {
            selectedRegServices.push(btn.dataset.value);
        });

        if (selectedRegServices.length === 0) { alert("කරුණාකර අවම වශයෙන් එක් සේවාවක් හෝ තෝරන්න."); return; }

        const submitBtn = document.querySelector('#registerGarageForm .submit-btn');
        submitBtn.innerText = "Registering...";
        submitBtn.disabled = true;

        auth.createUserWithEmailAndPassword(gEmail, gPassword)
            .then((userCredential) => {
                const user = userCredential.user;

                const newGarage = {
                    uid: user.uid,
                    name: gName,
                    email: gEmail,
                    lat: parseFloat(coordsArray[0]),
                    lng: parseFloat(coordsArray[1]),
                    phone: gPhone,
                    services: selectedRegServices,
                    status: "online"
                };

                return db.collection("garages").add(newGarage);
            })
            .then(() => {
                alert("ඔබේ ගරාජය සාර්ථකව ලියාපදිංචි කරන ලදී!");
                window.location.href = "dashboard.html";
            })
            .catch(error => {
                console.error("Error registering garage: ", error);
                alert("ලියාපදිංචි වීමේදී දෝෂයක් ඇතිවිය: " + error.message);
                submitBtn.innerText = "Complete Registration";
                submitBtn.disabled = false;
            });
    });
}

// ==========================================
// 5. FIND NEARBY GARAGES (FETCHING FROM FIREBASE)
// ==========================================
const initialGarages = [
    { name: "Saman Auto Care (Colombo)", lat: 6.9271, lng: 79.8612, phone: "0771111111", services: ["engine", "tyre", "oil", "battery"] },
    { name: "Colombo Quick Fix", lat: 6.9350, lng: 79.8500, phone: "0772221111", services: ["towing", "ac", "fuel"] },
    { name: "Kumara Garage (Kandy)", lat: 7.2906, lng: 80.6337, phone: "0773333333", services: ["battery", "ac", "tyre", "engine"] },
    { name: "Galle Auto Fix (Galle)", lat: 6.0328, lng: 80.2168, phone: "0774444444", services: ["engine", "oil", "battery", "tyre"] }
];

const findGaragesBtn = document.getElementById('findGaragesBtn');
const useCurrentLocBtn = document.getElementById('useCurrentLocBtn');
const searchAreaInput = document.getElementById('searchAreaInput');
const garagesMapModal = document.getElementById('garagesMapModal');
const closeGaragesMapModal = document.getElementById('closeGaragesMapModal');

let resultsMap;
let userCoords = null;

function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

if (useCurrentLocBtn) {
    useCurrentLocBtn.addEventListener('click', () => {
        if (navigator.geolocation) {
            useCurrentLocBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Detecting...';
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    userCoords = [pos.coords.latitude, pos.coords.longitude];
                    searchAreaInput.value = "Current Location Detected";
                    useCurrentLocBtn.innerHTML = '<i class="fa-solid fa-check"></i> Location Found';
                    useCurrentLocBtn.style.color = "#25d366";
                },
                (err) => {
                    console.error("Could not get current location:", err);
                    alert("Could not get your location. Allow location access and try again, or enter a town/area.");
                    useCurrentLocBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Use current location';
                }
            );
        } else {
            alert("This browser does not support location access. Enter a town or area instead.");
        }
    });
}

if (searchAreaInput) {
    searchAreaInput.addEventListener('input', () => {
        userCoords = null;
        if (useCurrentLocBtn) {
            useCurrentLocBtn.style.removeProperty('color');
            useCurrentLocBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Use current location';
        }
    });
}

if (findGaragesBtn && garagesMapModal) {
    findGaragesBtn.addEventListener('click', async () => {
        const selectedCheckboxes = document.querySelectorAll('.service-card input[type="checkbox"]:checked');
        const selectedServices = Array.from(selectedCheckboxes).map(cb => cb.value);

        let searchLat = null;
        let searchLng = null;

        findGaragesBtn.innerHTML = "SEARCHING...";

        if (userCoords) {
            searchLat = userCoords[0];
            searchLng = userCoords[1];
        } else if (searchAreaInput && searchAreaInput.value.trim() !== "" && searchAreaInput.value !== "Current Location Detected") {
            try {
                const query = `${searchAreaInput.value.trim()}, Sri Lanka`;
                const params = new URLSearchParams({ format: 'json', q: query, limit: '1' });
                const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`);
                if (!response.ok) throw new Error(`Location lookup failed (${response.status})`);
                const data = await response.json();
                if (!data || data.length === 0) throw new Error("No matching location was found.");
                if (data && data.length > 0) {
                    searchLat = parseFloat(data[0].lat);
                    searchLng = parseFloat(data[0].lon);
                } else {
                    alert("ඔබ ලබාදුන් නගරය සිතියමේ සොයාගත නොහැක.");
                }
            } catch (err) {
                console.error("Location search failed:", err);
                alert("Could not find that location. Check the spelling or try another town/area.");
                findGaragesBtn.innerHTML = "FIND NEARBY GARAGES";
                return;
            }
        }

        try {
            const snapshot = await db.collection("garages").get();
            let allGarages = [];
            snapshot.forEach(doc => allGarages.push(doc.data()));

            if (allGarages.length === 0) {
                for (let g of initialGarages) {
                    await db.collection("garages").add(g);
                    allGarages.push(g);
                }
            }

            const filteredGarages = allGarages.filter(garage => {
                if (garage.status === "offline") return false;
                if (!Number.isFinite(Number(garage.lat)) || !Number.isFinite(Number(garage.lng))) return false;
                let serviceMatch = true;
                if (selectedServices.length > 0) {
                    if (!garage.services) return false;
                    serviceMatch = selectedServices.some(service => garage.services.includes(service));
                }

                let distanceMatch = true;
                if (searchLat !== null && searchLng !== null) {
                    const dist = getDistance(searchLat, searchLng, garage.lat, garage.lng);
                    if (dist > 30) distanceMatch = false;
                }
                return serviceMatch && distanceMatch;
            });

            findGaragesBtn.innerHTML = "FIND NEARBY GARAGES";

            if (filteredGarages.length === 0) {
                alert("මෙම ප්‍රදේශයේ ඔබ තෝරාගත් සේවාවන් සහිත ගරාජ් කිසිවක් දැනට ලියාපදිංචි වී නොමැත.");
                return;
            }

            garagesMapModal.classList.add('active');

            setTimeout(() => {
                if (!resultsMap) {
                    resultsMap = L.map('resultsMap').setView([7.8731, 80.7718], 8);
                    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri' }).addTo(resultsMap);
                }

                resultsMap.eachLayer((layer) => { if (layer instanceof L.Marker) resultsMap.removeLayer(layer); });

                const garageIcon = L.icon({ iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png', iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34] });
                const userIcon = L.icon({ iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png', iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34] });

            filteredGarages.forEach(garage => {
    let distText = "";
    // Google Maps Directions Link එක සකස් කිරීම
    let directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${garage.lat},${garage.lng}`;
    
    if (searchLat && searchLng) {
        const dist = getDistance(searchLat, searchLng, garage.lat, garage.lng);
        distText = `<p style="margin:0 0 5px 0; font-size:12px; color:red;"><b>Distance:</b> ${dist.toFixed(1)} km</p>`;
        // පාරිභෝගිකයා සිටින තැන සිට ගරාජය වෙත මාර්ගය ලබා දීම
        directionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${searchLat},${searchLng}&destination=${garage.lat},${garage.lng}`;
    }

    const popupContent = `
        <div style="color: black; width: 190px;">
            <h4 style="margin:0 0 5px 0;">${garage.name}</h4>
            <p style="margin:0 0 5px 0; font-size:12px;"><b>Services:</b> ${garage.services ? garage.services.join(", ") : "N/A"}</p>
            <p style="margin:0 0 5px 0; font-size:12px;"><b>Phone:</b> ${garage.phone}</p>
            ${distText}
            
            <!-- Google Maps Directions බොත්තම -->
            <a href="${directionsUrl}" target="_blank" style="display:block; text-align:center; background:#2ecc71; color:white; text-decoration:none; padding:7px; border-radius:4px; font-weight:bold; font-size:12px; margin-bottom:6px;">
                <i class="fa-solid fa-diamond-turn-right"></i> Get Directions (Google Maps)
            </a>

            <button onclick="sendMechanicRequest('${garage.phone}', '${garage.name}', this)" style="background:#1d3eff; color:white; border:none; padding:8px; border-radius:4px; cursor:pointer; width:100%; font-weight:bold;">Request Mechanic</button>
        </div>`;
    L.marker([garage.lat, garage.lng], { icon: garageIcon }).addTo(resultsMap).bindPopup(popupContent);
            });


                    if (searchLat !== null && searchLng !== null) {
                        L.marker([searchLat, searchLng], { icon: userIcon }).addTo(resultsMap).bindPopup("<b>You are here!</b>").openPopup();
                        resultsMap.setView([searchLat, searchLng], 12);
                  } else {
                        resultsMap.setView([7.8731, 80.7718], 7);
                    }
                    resultsMap.invalidateSize();
                }, 400);

            } catch (error) {
                console.error("Error fetching data: ", error);
                alert("අන්තර්ජාලයෙන් දත්ත ලබා ගැනීමේදී දෝෂයක් ඇති විය.");
                findGaragesBtn.innerHTML = "FIND NEARBY GARAGES";
            }
         });
}
if (closeGaragesMapModal) closeGaragesMapModal.addEventListener('click', () => garagesMapModal.classList.remove('active'));
if (garagesMapModal) garagesMapModal.addEventListener('click', (e) => { if (e.target === garagesMapModal) garagesMapModal.classList.remove('active'); });

// ==========================================
// 6. SEND MECHANIC REQUEST TO FIREBASE
// ==========================================
window.sendMechanicRequest = function (garagePhone, garageName, btnElement) {
    let customerPhone = prompt("කරුණාකර ඔබගේ දුරකථන අංකය ඇතුළත් කරන්න:");

    if (customerPhone == null || customerPhone.trim() === "") {
        alert("ඉල්ලීම යැවීමට ඔබගේ දුරකථන අංකය අත්‍යවශ්‍ය වේ!");
        return;
    }

    const originalText = btnElement.innerHTML;
    btnElement.innerHTML = "SENDING...";
    btnElement.disabled = true;

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function (position) {
                sendDataToFirebase(position.coords.latitude, position.coords.longitude);
            },
            function (error) {
                alert("අවවාදයයි: ඔබගේ ස්ථානය ලබා ගැනීමට නොහැකි විය. ගරාජය ඔබව දුරකථනයෙන් සම්බන්ධ කර ගනු ඇත.");
                sendDataToFirebase(null, null);
            },
            { enableHighAccuracy: true }
        );
    } else {
        alert("ඔබගේ බ්‍රවුසරය ස්ථානය ලබා දීමට සහය නොදක්වයි.");
        sendDataToFirebase(null, null);
    }

    function sendDataToFirebase(lat, lng) {
        const requestData = {
            garagePhone: garagePhone,
            garageName: garageName,
            customerPhone: customerPhone,
            customerLat: lat,
            customerLng: lng,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            status: "pending"
        };

        db.collection("requests").add(requestData)
            .then((docRef) => {
                alert(garageName + " වෙත ඔබගේ ඉල්ලීම සාර්ථකව යවන ලදී! කරුණාකර රැඳී සිටින්න...");
                btnElement.innerHTML = "WAITING...";
                btnElement.style.background = "#f39c12";

                const unsubscribe = db.collection("requests").doc(docRef.id)
                    .onSnapshot((doc) => {
                        const data = doc.data();
                        if (data && data.status === "accepted") {
                            alert("✅ සුබ ආරංචියක්! " + garageName + " විසින් ඔබගේ ඉල්ලීම භාරගෙන ඇත. ඔවුන් ඉක්මනින් ඔබව දුරකථනයෙන් අමතනු ඇත.");
                            btnElement.innerHTML = "ACCEPTED ✓";
                            btnElement.style.background = "#2ecc71";
                            unsubscribe();
                        }
                    });
            })
            .catch((error) => {
                console.error("Error sending request: ", error);
                alert("ඉල්ලීම යැවීමේදී දෝෂයක් මතු විය.");
                btnElement.innerHTML = originalText;
                btnElement.disabled = false;
            });
    }
};

// ==========================================
// 7. MOBILE MENU TOGGLE LOGIC
// ==========================================
const mobileMenuBtn = document.getElementById('mobile-menu');
const navMenu = document.getElementById('nav-menu');

if (mobileMenuBtn && navMenu) {
    mobileMenuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        if (navMenu.classList.contains('active')) {
            mobileMenuBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        } else {
            mobileMenuBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
        }
    });

    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            mobileMenuBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
        });
    });
}

// ==========================================
// 8. අලුතින් එකතු කළ කොටස: REGISTRATION සිතියම (MAP) ලෝඩ් කිරීම
// ==========================================
const regMapElement = document.getElementById('registerMap');
if (regMapElement) {
    // ශ්‍රී ලංකාව මැදට වෙන්න සිතියම පෙන්වීම
    const regMap = L.map('registerMap').setView([7.8731, 80.7718], 7);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri'
    }).addTo(regMap);

    let marker;
        const useRegCurrentLocBtn = document.getElementById('useRegCurrentLocBtn');
    if (useRegCurrentLocBtn) {
        useRegCurrentLocBtn.addEventListener('click', () => {
            if (!navigator.geolocation) {
                alert("ඔබගේ බ්‍රවුසරය ස්ථානය ලබා දීමට (Geolocation) සහය නොදක්වයි.");
                return;
            }

            useRegCurrentLocBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Detecting...';
            useRegCurrentLocBtn.disabled = true;

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;

                    if (marker) {
                        regMap.removeLayer(marker);
                    }
                    marker = L.marker([lat, lng]).addTo(regMap);
                    regMap.setView([lat, lng], 15);

                    document.getElementById('locationCoordinates').value = `${lat},${lng}`;
                    useRegCurrentLocBtn.innerHTML = '<i class="fa-solid fa-check"></i> Location Found';
                    useRegCurrentLocBtn.style.color = "#25d366";
                    useRegCurrentLocBtn.disabled = false;
                },
                (error) => {
                    console.error("Geolocation error:", error);
                    alert("ඔබගේ ස්ථානය ලබා ගැනීමට නොහැකි විය. කරුණාකර Location අවසරය ලබා දී නැවත උත්සාහ කරන්න.");
                    useRegCurrentLocBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> Use Current Location';
                    useRegCurrentLocBtn.disabled = false;
                },
                { enableHighAccuracy: true }
            );
        });
    }


    // සිතියම ක්ලික් කළ විට ලොකේෂන් එක ගැනීම
    regMap.on('click', function (e) {
        const lat = e.latlng.lat;
        const lng = e.latlng.lng;

        // පරණ මාකර් එක අයින් කරලා අලුත් තැන මාකර් එකක් දැමීම
        if (marker) {
            regMap.removeLayer(marker);
        }
        marker = L.marker([lat, lng]).addTo(regMap);

        // HTML එකේ තියෙන Input කොටුවට අදාළ ඛණ්ඩාංක (coordinates) දැමීම
        document.getElementById('locationCoordinates').value = `${lat},${lng}`;
    });
}

// ==========================================
// 9. අලුතින් එකතු කළ කොටස: REGISTRATION සේවා (Services) තේරීමේ බොත්තම්
// ==========================================
const regServiceBtns = document.querySelectorAll('.reg-srv-btn');
if (regServiceBtns.length > 0) {
    regServiceBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.toggle('active');
            // තේරුවාම බොත්තමේ පාට වෙනස් වීම
            if (btn.classList.contains('active')) {
                btn.style.background = "#1d3eff";
                btn.style.color = "white";
            } else {
                btn.style.background = "";
                btn.style.color = "";
            }
        });
    });
}