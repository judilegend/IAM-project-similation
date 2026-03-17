/**
 * SAP CIAM (Gigya) Biometrics Demo Logic
 * Ce script simule l'intégration de WebAuthn / FIDO2 telle qu'elle 
 * serait implémentée via le SDK SAP Customer Data Cloud (gigya.js).
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const stepInitial = document.getElementById('step-initial');
    const stepBiometric = document.getElementById('step-biometric');
    const stepSuccess = document.getElementById('step-success');
    
    const usernameInput = document.getElementById('username');
    const btnLogin = document.getElementById('btn-login');
    const btnRegister = document.getElementById('btn-register');
    const btnCancel = document.getElementById('btn-cancel');
    const btnLogout = document.getElementById('btn-logout');
      const videoElement = document.getElementById('webcam-video');
    const cameraContainer = document.querySelector('.camera-container');
    const authStatus = document.getElementById('auth-status');
    const biometricTitle = document.getElementById('biometric-title');
    const biometricDesc = document.getElementById('biometric-desc');
    const loggedUser = document.getElementById('logged-user');

    let currentMode = 'login'; // 'login' or 'register'
    let fakeUserDatabase = JSON.parse(localStorage.getItem('sap_demo_users')) || {};
    let stream = null;
    let scanTimeout = null;

    // --- Helpers ---
    const switchStep = (stepElement) => {
        document.querySelectorAll('.step').forEach(step => step.classList.remove('active'));
        setTimeout(() => {
            stepElement.classList.add('active');
        }, 50); // Small delay for CSS transition
    };

    const updateStatus = (message, type = '') => {
        authStatus.textContent = message;
        authStatus.className = 'status-message'; // reset
        if (type) authStatus.classList.add(type);
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        if (scanTimeout) clearTimeout(scanTimeout);
        cameraContainer.classList.remove('scanning');
        cameraContainer.classList.remove('success');
    };

    // --- Helpers pour l'UI après succès ---
    const successUI = (username, message) => {
        cameraContainer.classList.add('success');
        updateStatus(message, "success");
        setTimeout(() => {
            stopCamera();
            loggedUser.textContent = username;
            switchStep(stepSuccess);
        }, 2000);
    };

    // --- Fonction de Simulation Locale (fallback pour la démo) ---
    const simulateLocalWebAuthn = (username, mode) => {
        setTimeout(() => {
            cameraContainer.classList.add('scanning');
            updateStatus("Appel à l'OS (Windows Hello / FaceID)...", "");
            
            setTimeout(() => {
                cameraContainer.classList.remove('scanning');
                
                if (mode === 'register') {
                    fakeUserDatabase[username] = { registeredAt: Date.now(), type: 'FaceID_Simulation' };
                    localStorage.setItem('sap_demo_users', JSON.stringify(fakeUserDatabase));
                    successUI(username, "Clé d'accès créée et associée !");
                } else {
                     if (!fakeUserDatabase[username]) {
                         updateStatus("Aucune clé FIDO2 trouvée. Veuillez vous inscrire.", "error");
                         return;
                     }
                     successUI(username, "Identité confirmée par l'OS (FIDO2) !");
                }
            }, 2500);
        }, 1500);
    };

    // --- Action d'Authentification avec SAP Gigya (FIDO2 / WebAuthn) ---
    const startFacialRecognition = async () => {
        const username = usernameInput.value.trim();
        if (!username) {
            alert('Veuillez entrer un nom d\'utilisateur.');
            return;
        }

        // Pour la présentation : On garde l'interface de la caméra 
        // pour illustrer ce qui se passe avant l'appel à Gigya.
        if (currentMode === 'register') {
            biometricTitle.textContent = "Enregistrement Biométrique (FIDO2)";
            biometricDesc.textContent = "Création de la clé cryptographique via SAP Gigya.";
        } else {
            biometricTitle.textContent = "Connexion Sans Mot de passe (FIDO2)";
            biometricDesc.textContent = "Validation du défi cryptographique avec SAP Gigya.";
        }
        
        switchStep(stepBiometric);
        updateStatus("Contact avec le composant FIDO2...", "");
        cameraContainer.classList.remove('success');

        // Simulation de l'allumage de la caméra pour votre UI de démo esthétique
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
            videoElement.srcObject = stream;
        } catch (e) {
            console.log("Caméra non disponible pour la démo UI...");
        }

        // --- INTÉGRATION API GIGYA OFFICIELLE ---
        if (currentMode === 'register') {
            updateStatus("Demande d'enregistrement FIDO2 à SAP Cloud...", "");
            
            // Appel à l'API SAP Gigya pour l'enregistrement
            if (window.gigya && gigya.fido && gigya.fido.register) {
                gigya.fido.register({
                    callback: function(response) {
                        if (response.errorCode === 0) {
                            successUI(username, "Appareil biométrique associé avec succès sur SAP !");
                        } else {
                            console.error("Erreur d'enregistrement Gigya:", response);
                            // En cas d'erreur avec la clé API sur localhost, on lance la simulation
                            simulateLocalWebAuthn(username, 'register');
                        }
                    }
                });
            } else {
                console.warn("Le SDK Gigya FIDO n'est pas prêt. Lancement de la simulation.");
                simulateLocalWebAuthn(username, 'register');
            }
            
        } else {
            updateStatus("Vérification de " + username + " avec SAP CDC...", "");
            
            // Appel à l'API SAP Gigya pour la connexion
            if (window.gigya && gigya.fido && gigya.fido.login) {
                gigya.fido.login({
                    loginID: username, // Paramètre de connexion (selon config Gigya)
                    callback: function(response) {
                        if (response.errorCode === 0) {
                            successUI(response.user ? response.user.firstName : username, "Authentification Passwordless réussie !");
                        } else {
                            console.error("Erreur de connexion Gigya:", response);
                            simulateLocalWebAuthn(username, 'login');
                        }
                    }
                });
            } else {
                console.warn("Le SDK Gigya FIDO n'est pas prêt. Lancement de la simulation.");
                simulateLocalWebAuthn(username, 'login');
            }
        }
    };

    // --- Event Listeners ---
    btnLogin.addEventListener('click', () => {
        currentMode = 'login';
        startFacialRecognition();
    });

    btnRegister.addEventListener('click', () => {
        currentMode = 'register';
        startFacialRecognition();
    });

    btnCancel.addEventListener('click', () => {
         stopCamera();
         switchStep(stepInitial);
    });

    btnLogout.addEventListener('click', () => {
        usernameInput.value = '';
        switchStep(stepInitial);
    });
});
