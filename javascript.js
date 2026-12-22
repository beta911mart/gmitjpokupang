// =========================================================================
// JPO DIGITAL - CORE FRONTEND SCRIPT (Siap Unduh)
// Catatan: Pastikan variabel global (SCRIPT_URL, waNomorSekretariat, BIBLE_BOOKS,
// CHURCH_LAT, CHURCH_LON, totalOnlineUsers, currentActiveGallery, currentPhotoIndex)
// serta elemen modal (hymnModal, ktjModal, indexKonfModal) tersedia di HTML/konfigurasi.
// =========================================================================

/**
 * Menangani proses permohonan pendaftaran profil pengguna baru menggunakan permintaan API ke server.
 */
async function handleRegisterForAction(e) {
    e.preventDefault();
    const btn = document.getElementById("btnRegSubmit");
    const nama = document.getElementById("regNama").value.trim();
    const wa = document.getElementById("regWa").value.trim();

    btn.disabled = true;
    btn.innerHTML = "Membuat Akun...";

    try {
        const response = await fetch(SCRIPT_URL, {
            method: "POST",
            redirect: "follow",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ action: "register", nama_lengkap: nama, no_whatsapp: wa })
        });
        const result = await response.json();

        if (result.status === "success") {
            const u = result.user;
            Swal.fire({
                icon: 'success',
                title: 'Pendaftaran Berhasil! 🎉',
                html: `
                    <div class="text-left bg-slate-900 p-4 rounded-xl text-slate-200 text-xs space-y-2.5 border border-slate-800 mt-2">
                        <p>Syalom <b>${u.nama_lengkap}</b>, akun Anda berhasil dibuat.</p>
                        <hr class="border-slate-800 my-2">
                        <p>👤 <b>Username Unik:</b> <code class="bg-purple-950 text-purple-300 px-2 py-0.5 rounded font-mono font-bold">${u.username}</code></p>
                        <p>🔑 <b>Password (PIN):</b> <code class="bg-rose-950 text-rose-300 px-2 py-0.5 rounded font-mono font-bold">${u.password}</code></p>
                    </div>
                `,
                showCancelButton: true,
                confirmButtonText: '📋 Salin Akun',
                cancelButtonText: '🔑 Lanjut ke Login',
                confirmButtonColor: '#9333ea',
                cancelButtonColor: '#334155',
                allowOutsideClick: false
            }).then((clickResult) => {
                if (clickResult.isConfirmed) {
                    navigator.clipboard.writeText(`Username: ${u.username}\nPassword: ${u.password}`).then(() => {
                        showToast("Akun berhasil disalin!");
                    });
                }
                toggleAuthTab('login');
            });
            btn.disabled = false;
            btn.innerHTML = "Daftar Akun Baru";
        } else {
            showToast(result.message, "error");
            btn.disabled = false;
            btn.innerHTML = "Daftar Akun Baru";
        }
    } catch (err) {
        showToast("Kesalahan koneksi.", "error");
        btn.disabled = false;
        btn.innerHTML = "Daftar Akun Baru";
    }
}

/**
 * Mengganti tampilan tab pada antarmuka halaman autentikasi antara mode masuk (login) dan pendaftaran.
 */
function toggleAuthTab(type) {
    const loginForm = document.getElementById("formLogin");
    const regForm = document.getElementById("formRegister");
    const loginBtn = document.getElementById("tabLoginBtn");
    const regBtn = document.getElementById("tabRegBtn");
    if (!loginForm || !regForm || !loginBtn || !regBtn) return;

    if (type === 'login') {
        loginForm.classList.remove("hidden");
        regForm.classList.add("hidden");
        loginBtn.className = "flex-1 pb-2 font-semibold text-purple-400 border-b-2 border-purple-400 text-xs";
        regBtn.className = "flex-1 pb-2 text-slate-500 text-xs";
    } else {
        loginForm.classList.add("hidden");
        regForm.classList.remove("hidden");
        regBtn.className = "flex-1 pb-2 font-semibold text-purple-400 border-b-2 border-purple-400 text-xs";
        loginBtn.className = "flex-1 pb-2 text-slate-500 text-xs";
    }
}

/**
 * Menangani peristiwa penyerahan (submit) form login dan memvalidasi akses data pengguna dengan server.
 */
async function handleLoginForAction(e) {
    e.preventDefault();
    const btn = document.getElementById("btnLoginSubmit");
    const nama = document.getElementById("loginNama").value;
    const pin = document.getElementById("loginPin").value;

    btn.disabled = true;
    btn.innerHTML = "Memproses...";

    try {
        const response = await fetch(SCRIPT_URL, {
            method: "POST",
            redirect: "follow",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ action: "login", nama_lengkap: nama, pin_4_digit: pin })
        });
        const result = await response.json();

        if (result.status === "success") {
            showToast("Login Berhasil!");
            localStorage.setItem("user_gereja", JSON.stringify(result.user));
            updateAuthNavText();
            window.currentUser = result.user;
            if (typeof checkSekretariatDutyBalloon === 'function') checkSekretariatDutyBalloon();

            if (typeof window.pendingAuthAction === 'function') {
                window.pendingAuthAction();
                window.pendingAuthAction = null;
            } else {
                switchTab('home');
            }
        } else {
            showToast(result.message, "error");
            btn.disabled = false;
            btn.innerHTML = "Masuk & Lanjutkan";
        }
    } catch (err) {
        showToast("Kesalahan koneksi.", "error");
        btn.disabled = false;
        btn.innerHTML = "Masuk & Lanjutkan";
    }
}

/**
 * Merender konten spesifik yang sesuai dengan tab utama yang dipilih (Beranda, Notifikasi, atau Profil).
 */
function switchTab(tab, isBack = false, isReplace = false) {
    if (!isBack) {
        if (isReplace) replaceNavState('switchTab', [tab]);
        else pushNavState('switchTab', [tab]);
    }

    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");

    if (tab === 'home') {
        if (headerEl) headerEl.innerText = "GMIT Jemaat PNIEL Oebobo";
        setTimeout(() => {
            if (typeof checkYouTubeLiveStatusAutomatically === 'function') {
                checkYouTubeLiveStatusAutomatically();
            }
            if (typeof checkSekretariatDutyBalloon === 'function') {
                checkSekretariatDutyBalloon();
            }
        }, 300);
    } else if (tab === 'notifikasi') {
        if (headerEl) headerEl.innerText = "Notifikasi & Kotak Masuk";
    } else if (tab === 'profil') {
        if (headerEl) headerEl.innerText = "Akun & Profil Jemaat";
    }

    triggerPageTransition();

    const savedTheme = getSavedUiTheme();
    const menuShapeClass = savedTheme === 'easter'
        ? 'rounded-[50%_50%_50%_50%_/_60%_60%_40%_40%]'
        : (savedTheme === 'christmas' ? 'rounded-2xl transform rotate-45' : 'rounded-full');
    const innerShapeTransform = savedTheme === 'christmas' ? 'transform -rotate-45' : '';

    if (tab === 'home') {
        main.innerHTML = `
            <div class="space-y-6 pt-2">
                <div class="grid grid-cols-4 gap-4 text-center">
                    <div onclick="openAboutPage()" class="cursor-pointer flex flex-col items-center animate-card-hover group active:scale-95 transition-transform duration-100">
                        <div class="home-menu-icon relative w-14 h-14 bg-gradient-to-tr from-cyan-500 to-blue-500 ${menuShapeClass} flex items-center justify-center mb-1 overflow-hidden border-2 border-white transition-all duration-500 shadow-[0_0_12px_rgba(6,182,212,0.7)]">
                            <img src="jpo.ico" alt="Tentang JPO" class="home-menu-inner w-full h-full object-cover ${innerShapeTransform}">
                        </div>
                        <span class="text-[11px] text-slate-300 font-medium group-hover:text-cyan-400 transition">Tentang</span>
                    </div>
                    <div onclick="openDownloadCenter()" class="cursor-pointer flex flex-col items-center animate-card-hover group active:scale-95 transition-transform duration-100">
                        <div class="home-menu-icon relative w-14 h-14 bg-gradient-to-tr from-amber-500 to-orange-400 ${menuShapeClass} flex items-center justify-center text-xl mb-1 border-2 border-white transition-all duration-500 shadow-[0_0_12px_rgba(245,158,11,0.7)]">
                            <span class="home-menu-inner ${innerShapeTransform}">📥</span>
                        </div>
                        <span class="text-[11px] text-slate-300 font-medium group-hover:text-amber-400 transition">Download</span>
                    </div>
                    <div onclick="openLibraryMenu()" class="cursor-pointer flex flex-col items-center animate-card-hover group active:scale-95 transition-transform duration-100">
                        <div class="home-menu-icon relative w-14 h-14 bg-gradient-to-tr from-purple-500 to-fuchsia-500 ${menuShapeClass} flex items-center justify-center text-xl mb-1 border-2 border-white transition-all duration-500 shadow-[0_0_12px_rgba(168,85,247,0.7)]">
                            <span class="home-menu-inner ${innerShapeTransform}">📖</span>
                        </div>
                        <span class="text-[11px] text-slate-300 font-medium group-hover:text-purple-300 transition">Alkitab & Nyanyian</span>
                    </div>
                    <div onclick="openEventsList()" class="cursor-pointer flex flex-col items-center animate-card-hover group active:scale-95 transition-transform duration-100">
                        <div class="home-menu-icon relative w-14 h-14 bg-gradient-to-tr from-sky-500 to-blue-600 ${menuShapeClass} flex items-center justify-center text-xl mb-1 border-2 border-white transition-all duration-500 shadow-[0_0_12px_rgba(14,165,233,0.7)]">
                            <span class="home-menu-inner ${innerShapeTransform}">📅</span>
                        </div>
                        <span class="text-[11px] text-slate-300 font-medium group-hover:text-sky-400 transition">Kegiatan</span>
                    </div>
                    <div onclick="openChatRoom()" class="cursor-pointer flex flex-col items-center animate-card-hover group active:scale-95 transition-transform duration-100">
                        <div class="home-menu-icon relative w-14 h-14 bg-gradient-to-tr from-pink-500 to-rose-600 ${menuShapeClass} flex items-center justify-center text-xl mb-1 border-2 border-white transition-all duration-500 shadow-[0_0_12px_rgba(236,72,153,0.7)]">
                            <span class="home-menu-inner ${innerShapeTransform}">💬</span>
                        </div>
                        <span class="text-[11px] text-slate-300 font-medium group-hover:text-pink-400 transition">Komunitas</span>
                    </div>
                    <div onclick="openBirthdayList()" class="cursor-pointer flex flex-col items-center animate-card-hover group active:scale-95 transition-transform duration-100">
                        <div class="home-menu-icon relative w-14 h-14 bg-gradient-to-tr from-emerald-400 to-teal-600 ${menuShapeClass} flex items-center justify-center text-xl mb-1 border-2 border-white transition-all duration-500 shadow-[0_0_12px_rgba(52,211,153,0.7)]">
                            <span class="home-menu-inner ${innerShapeTransform}">🎂</span>
                        </div>
                        <span class="text-[11px] text-slate-300 font-medium group-hover:text-emerald-400 transition">Ulang Tahun</span>
                    </div>
                    <div onclick="openPrayerMenu()" class="cursor-pointer flex flex-col items-center animate-card-hover group active:scale-95 transition-transform duration-100">
                        <div class="home-menu-icon relative w-14 h-14 bg-gradient-to-tr from-green-300 to-emerald-500 ${menuShapeClass} flex items-center justify-center text-xl mb-1 border-2 border-white transition-all duration-500 shadow-[0_0_12px_rgba(110,231,183,0.7)]">
                            <span class="home-menu-inner ${innerShapeTransform}">🙏</span>
                        </div>
                        <span class="text-[11px] text-slate-300 font-medium group-hover:text-green-400 transition">Dukungan Doa</span>
                    </div>
                    <div onclick="openDonationList()" class="cursor-pointer flex flex-col items-center animate-card-hover group active:scale-95 transition-transform duration-100">
                        <div class="home-menu-icon relative w-14 h-14 bg-gradient-to-tr from-blue-400 to-indigo-600 ${menuShapeClass} flex items-center justify-center text-xl mb-1 border-2 border-white transition-all duration-500 shadow-[0_0_12px_rgba(96,165,250,0.7)]">
                            <span class="home-menu-inner ${innerShapeTransform}">🎁</span>
                        </div>
                        <span class="text-[11px] text-slate-300 font-medium group-hover:text-blue-400 transition">Persembahan</span>
                    </div>
                </div>

                <div class="pt-2 space-y-2">
                    <h3 class="font-bold text-xs text-purple-400 uppercase tracking-wider">Media & Pustaka Jemaat</h3>
                    <div class="grid grid-cols-3 landscape:sm:grid-cols-6 gap-3 pt-2">
                        <div id="sekretariat-card" onclick="openCategoriesMenu()" class="relative bg-slate-900 border border-amber-200/40 rounded-xl p-2.5 text-center cursor-pointer hover:border-amber-400 transition duration-500 animate-card-hover">
                            <div class="sekretariat-orbit-ring" aria-hidden="true"></div>
                            <div id="sekretariat-duty-balloon" class="hidden absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[8.5px] font-bold px-2 py-0.5 rounded-full shadow-[0_4px_12px_rgba(245,158,11,0.65)] border border-amber-200 animate-bounce pointer-events-none">
                                🔔 <span id="sekretariat-balloon-text">Ada Tugas!</span>
                            </div>
                            <div class="sekretariat-card-content">
                                <div class="h-16 bg-amber-500/10 rounded-lg flex items-center justify-center text-2xl mb-2">📝</div>
                                <span class="text-xs font-semibold text-slate-200">Sekretariat</span>
                            </div>
                        </div>
                        <div onclick="openVideosMenu()" class="bg-slate-900 border border-sky-200/40 rounded-xl p-2.5 text-center cursor-pointer hover:border-sky-400 transition duration-500 animate-card-hover">
                            <div class="h-16 bg-sky-500/10 rounded-lg flex items-center justify-center text-2xl mb-2">▶️</div>
                            <span class="text-xs font-semibold text-slate-200">Youtube</span>
                        </div>
                        <div onclick="openGaleryMenu()" class="bg-slate-900 border border-yellow-200/40 rounded-xl p-2.5 text-center cursor-pointer hover:border-yellow-400 transition duration-500 animate-card-hover">
                            <div class="h-16 bg-yellow-500/10 rounded-lg flex items-center justify-center text-2xl mb-2">🖼️</div>
                            <span class="text-[11px] font-semibold text-slate-200">Galeri</span>
                        </div>
                        <div onclick="openBibleMenu()" class="bg-slate-900 border border-emerald-200/40 rounded-xl p-2.5 text-center cursor-pointer hover:border-emerald-400 transition duration-500 animate-card-hover">
                            <div class="h-16 bg-emerald-500/10 rounded-lg flex items-center justify-center text-2xl mb-2">✝️</div>
                            <span class="text-xs font-semibold text-slate-200">Renungan</span>
                        </div>
                        <div id="livestream-card" onclick="openLivestreamsMenu()" class="bg-slate-900 rounded-xl p-2.5 text-center cursor-pointer transition duration-500 animate-card-hover relative border border-orange-200/40 hover:border-orange-400">
                            <div id="livestream-border" class="absolute inset-0 border-2 border-rose-600 rounded-xl animate-pulse shadow-[0_0_15px_rgba(225,29,72,0.4)] pointer-events-none hidden"></div>
                            <div id="livestream-badge" class="absolute -top-2 -right-2 z-10 hidden">
                                <span class="bg-rose-600 text-white text-[9px] px-2 py-0.5 rounded-full font-bold animate-pulse shadow-lg shadow-rose-600/50">LIVE</span>
                            </div>
                            <div class="relative z-10 h-16 bg-orange-500/10 rounded-lg flex items-center justify-center text-2xl mb-2">📺</div>
                            <span class="relative z-10 text-[11px] font-semibold text-slate-200">Livestreams</span>
                        </div>
                        <div onclick="openStatistikMenu()" class="bg-slate-900 border border-pink-200/40 rounded-xl p-2.5 text-center cursor-pointer hover:border-pink-400 transition duration-500 animate-card-hover">
                            <div class="h-16 bg-pink-500/10 rounded-lg flex items-center justify-center text-2xl mb-2">📊</div>
                            <span class="text-xs font-semibold text-slate-200">Statistik</span>
                        </div>
                    </div>
                </div>
                <div onclick="window.location.href='games.html'" class="w-full bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 border border-purple-500/30 p-5 rounded-2xl shadow-xl cursor-pointer transition duration-500 hover:border-purple-400 flex justify-between items-center group my-4">
                    <div class="space-y-1.5 pr-2">
                        <span class="bg-purple-600/40 text-purple-300 text-[10px] px-2.5 py-0.5 rounded-full font-bold border border-purple-400/30 inline-block">✨ Fitur Baru & Hiburan</span>
                        <h3 class="font-bold text-sm sm:text-base text-white group-hover:text-purple-200 transition duration-500">Tantangan Kuis Alkitab</h3>
                        <p class="text-xs text-slate-300 leading-relaxed">Seberapa Kristenkah dirimu?</p>
                    </div>
                    <div class="bg-slate-950/60 p-3.5 rounded-xl border border-purple-500/20 text-3xl group-hover:scale-110 transition duration-500 flex-shrink-0 shadow-inner">
                        🏆
                    </div>
                </div>
            </div>
        `;
    } else if (tab === 'notifikasi') {
        checkAuthBeforeAction(async () => {
            if (headerEl) headerEl.innerText = "Notifikasi & Kotak Masuk";
            const badge = document.getElementById("unreadNotifBadge");
            if (badge) badge.classList.add("hidden");

            const mainEl = document.querySelector("main");
            mainEl.innerHTML = `
                <div class="space-y-3 pt-2">
                    <div class="flex justify-between items-center mb-3">
                        <p class="text-[11px] text-slate-400">Pemberitahuan warta, kegiatan & status Anda.</p>
                        <button onclick="showToast('Semua pesan ditandai telah dibaca.')" class="text-[10px] text-purple-400 font-semibold hover:underline">Tandai Dibaca</button>
                    </div>
                    <div id="notifListContainer" class="space-y-2">
                        <div class="text-center py-10 space-y-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl animate-pulse">
                            <p class="text-xs text-slate-400">Memuat pemberitahuan...</p>
                        </div>
                    </div>
                </div>
            `;

            try {
                const user = window.currentUser;
                const response = await fetch(SCRIPT_URL, {
                    method: "POST",
                    body: JSON.stringify({ action: "getUserNotifications", user_id: user.id })
                });
                const result = await response.json();
                const container = document.getElementById("notifListContainer");

                if (result.status === "success" && result.notifications && result.notifications.length > 0) {
                    const latestNotifId = result.notifications[result.notifications.length - 1].id;
                    localStorage.setItem("last_seen_notif_id", latestNotifId);

                    container.innerHTML = result.notifications.map(n => {
                        let formattedText = n.text;
                        let targetAction = "switchTab('home')";
                        const cat = (n.category || "").toLowerCase();
                        const textLower = (n.text || "").toLowerCase();

                        if (cat.includes('liturgi') || textLower.includes('liturgi')) targetAction = "openDownloadCenter()";
                        else if (cat.includes('warta') || textLower.includes('warta')) targetAction = "openDownloadCenter()";
                        else if (cat.includes('kegiatan') || cat.includes('agenda') || textLower.includes('kegiatan')) targetAction = "openEventsList()";
                        else if (cat.includes('doa') || cat.includes('balasan') || textLower.includes('doa')) targetAction = "openPrayerMenu()";
                        else if (cat.includes('persembahan') || cat.includes('donasi') || textLower.includes('donasi')) targetAction = "openDonationList()";
                        else if (cat.includes('verifikasi') || textLower.includes('akun')) targetAction = "switchTab('profil')";

                        formattedText = formattedText.replace(
                            "[Cek disini]",
                            `<a href="javascript:void(0)" onclick="${targetAction}" class="text-rose-600 font-bold animate-pulse underline ml-1">[Cek disini]</a>`
                        );

                        return `
                            <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1.5 shadow-sm animate-card-hover">
                                <div class="flex justify-between items-center">
                                    <span class="bg-purple-900/60 text-purple-300 text-[10px] px-2 py-0.5 rounded font-semibold">${n.category || 'Informasi'}</span>
                                    <span class="text-[10px] text-slate-500">${n.timestamp ? new Date(n.timestamp).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'}) : ''}</span>
                                </div>
                                <p class="text-xs text-slate-200 leading-relaxed">${formattedText}</p>
                            </div>
                        `;
                    }).join('');
                } else {
                    container.innerHTML = `
                        <div class="text-center py-10 space-y-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
                            <div class="text-3xl opacity-50">📭</div>
                            <p class="text-xs text-slate-400">Belum ada pesan global atau notifikasi khusus untuk Anda.</p>
                        </div>
                    `;
                }
            } catch (err) {
                const container = document.getElementById("notifListContainer");
                if (container) container.innerHTML = `<p class="text-xs text-rose-400 text-center py-6">Gagal memuat daftar notifikasi.</p>`;
            }
        });
    } else if (tab === 'profil') {
        checkAuthBeforeAction(() => {
            const user = window.currentUser;
            const roleStr = (user.adminRole || user.role || user.status_pelayanan || "").toLowerCase();
            let adminButtons = '';

            const canAccessSekretariat = roleStr.includes("sekretariat") || roleStr.includes("pendeta") || roleStr.includes("admin") || roleStr.includes("super") || roleStr.includes("developer");
            const canAccessSensus = roleStr.includes("sensus") || roleStr.includes("pendata") || roleStr.includes("super") || roleStr.includes("developer") || roleStr.includes("admin");
            const canAccessAdmin = roleStr.includes("developer") || roleStr.includes("super") || roleStr.includes("admin") || roleStr.includes("multi") || roleStr.includes("media");
            const canAccessCetakStruk = roleStr.includes("struk") || roleStr.includes("kasir") || roleStr.includes("super") || roleStr.includes("developer") || roleStr.includes("admin");
            const canAccessRoster = roleStr.includes("duty") || roleStr.includes("roster") || roleStr.includes("super") || roleStr.includes("developer") || roleStr.includes("admin") || roleStr.includes("pendeta");

            if (canAccessSekretariat) adminButtons += `<button onclick="window.location.href='sekretariat.html'" class="w-full text-center text-[11px] text-purple-400 hover:text-purple-300 p-2.5 transition duration-500 font-bold bg-purple-950/30 rounded-xl border border-purple-900/50 flex items-center justify-center gap-1.5 mt-2">🔒 Panel Sekretariat</button>`;
            if (canAccessSensus) adminButtons += `<button onclick="window.location.href='sensus.html'" class="w-full text-center text-[11px] text-amber-400 hover:text-amber-300 p-2.5 transition duration-500 font-bold bg-amber-950/30 rounded-xl border border-amber-900/50 flex items-center justify-center gap-1.5 mt-2">📊 Panel Petugas Sensus</button>`;
            if (canAccessAdmin) adminButtons += `<button onclick="window.location.href='admin.html'" class="w-full text-center text-[11px] text-emerald-400 hover:text-emerald-300 p-2.5 transition duration-500 font-bold bg-emerald-950/30 rounded-xl border border-emerald-900/50 flex items-center justify-center gap-1.5 mt-2">🖥️ Panel Multi Media</button>`;
            if (canAccessCetakStruk) adminButtons += `<button onclick="window.location.href='cetakstruk.html'" class="w-full text-center text-[11px] text-rose-400 hover:text-rose-300 p-2.5 transition duration-500 font-bold bg-zinc-950/30 rounded-xl border border-emerald-900/50 flex items-center justify-center gap-1.5 mt-2">🖨️ Panel Cetak Struk</button>`;
            if (canAccessRoster) adminButtons += `<button onclick="window.location.href='roster.html'" class="w-full text-center text-[11px] text-blue-400 hover:text-blue-300 p-2.5 transition duration-500 font-bold bg-blue-950/30 rounded-xl border border-blue-900/50 flex items-center justify-center gap-1.5 mt-2">📋 Panel Manajemen Roster</button>`;

            const rawFotoUrl = user.foto_profil || user.foto || user.url_foto || "";
            const safeFotoUrl = rawFotoUrl ? rawFotoUrl.replace("i.ibb.co/", "i.ibb.co.com/") : "";

            const profileImageHtml = safeFotoUrl
                ? `<img src="${safeFotoUrl}" class="w-full h-full object-cover relative z-10" crossorigin="anonymous" onerror="this.onerror=null; this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(user.nama_lengkap)}&background=7e22ce&color=fff&size=150';">`
                : `<div class="w-full h-full bg-slate-200 flex items-center justify-center relative z-10"><span class="text-3xl opacity-50">👤</span></div>`;

            const verifiedBadge = user.is_verified
                ? `<span class="inline-flex items-center gap-1.5 bg-blue-950/40 text-blue-300 border border-blue-500/30 text-[11px] px-2.5 py-1 rounded-full font-semibold mt-1">
                       <img src="bedge.png" class="w-4 h-4 object-contain inline-block align-middle" alt="Verified"> Jemaat Terverifikasi
                   </span>`
                : `<span class="bg-amber-600/30 text-amber-400 border border-amber-500/30 text-[10px] px-2.5 py-1 rounded-full font-semibold inline-flex items-center gap-1 mt-1">⏳ Menunggu Verifikasi</span>`;

            const verificationBanner = !user.is_verified
                ? `<div class="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border border-purple-500/30 p-3.5 rounded-2xl text-xs space-y-1 shadow-md mb-2">
                       <p class="font-bold text-purple-200 flex items-center gap-1.5"><span>✨</span> Keanggotaan Pniel Oebobo</p>
                       <p class="text-[11px] text-slate-300 leading-relaxed">Lengkapi data diri dan alamat domisili Anda untuk mendapatkan lencana resmi <b>Centang Biru <img src="bedge.png" class="w-4 h-4 inline-block align-middle" alt="Verified"> (Terverifikasi)</b> dari gereja.</p>
                   </div>`
                : '';

            main.innerHTML = `
                <div class="space-y-6 pt-2">
                    <div class="text-center space-y-2">
                        <div class="relative w-20 h-20 mx-auto">
                            <div onclick="document.getElementById('quickProfileUpload').click()" class="w-full h-full bg-purple-900 text-purple-200 font-bold text-2xl flex items-center justify-center rounded-full shadow-inner border border-purple-800 overflow-hidden relative group cursor-pointer">
                                ${profileImageHtml}
                                <div class="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20">
                                    <span class="text-white text-xl">📷</span>
                                </div>
                            </div>
                            <input type="file" id="quickProfileUpload" accept="image/*" class="hidden" onchange="prosesGantiFotoCepat(event)">
                        </div>
                        <h3 class="font-bold text-lg text-white">${user.nama_lengkap}</h3>
                        <div class="space-y-3 flex flex-col items-center">
                            <div>${verifiedBadge}</div>
                            <div class="w-full text-left">${verificationBanner}</div>
                        </div>
                        <p class="text-xs text-purple-400 font-medium">${user.status_pelayanan || 'Jemaat'}</p>
                    </div>
                    <div class="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3 text-xs shadow-sm">
                        <div class="border-b border-slate-800 pb-2"><span class="text-slate-400 block text-[10px]">Username Unik</span><span class="text-purple-300 font-mono font-bold">${user.username || '-'}</span></div>
                        <div class="border-b border-slate-800 pb-2"><span class="text-slate-400 block text-[10px]">Jenis Kelamin</span><span class="text-slate-200 font-medium">${user.jenis_kelamin || '<span class="text-amber-400 italic">Belum diisi</span>'}</span></div>
                        <div class="border-b border-slate-800 pb-2"><span class="text-slate-400 block text-[10px]">Lingkungan / Rayon</span><span class="text-slate-200 font-medium">Lingkungan ${user.lingkungan || '-'} - Rayon ${user.rayon || '-'}</span></div>
                        <div class="border-b border-slate-800 pb-2"><span class="text-slate-400 block text-[10px]">No. WhatsApp</span><span class="text-slate-200 font-medium">${user.no_whatsapp || '-'}</span></div>
                        <div class="border-b border-slate-800 pb-2"><span class="text-slate-400 block text-[10px]">Alamat Domisili</span><span class="text-slate-200 font-medium">${user.alamat || '<span class="text-amber-400 italic">Belum diisi</span>'}</span></div>
                        <div class="border-b border-slate-800 pb-2"><span class="text-slate-400 block text-[10px]">Pekerjaan</span><span class="text-slate-200 font-medium">${user.pekerjaan || '<span class="text-amber-400 italic">Belum diisi</span>'}</span></div>
                        <div class="border-b border-slate-800 pb-2"><span class="text-slate-400 block text-[10px]">Golongan Darah</span><span class="text-slate-200 font-medium">${user.golongan_darah || '-'}</span></div>
                        <div><span class="text-slate-400 block text-[10px]">Minat Pelayanan / Komisi</span><span class="text-slate-200 font-medium">${user.minat_pelayanan || '-'}</span></div>
                    </div>
                    <div class="space-y-2">
                        <button onclick="bukaPopupKTJ()" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold text-xs shadow-md transition duration-500 flex items-center justify-center gap-1.5">
                            <span>🪪</span> Tampilkan KTJ (Kartu Tanda Jemaat)
                        </button>
                        <button onclick="openExtendedProfileForm(true)" class="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-semibold text-xs shadow-md transition duration-500 flex items-center justify-center gap-1.5">
                            <span>✏️</span> Lengkapi / Perbarui Data Diri
                        </button>
                        <button onclick="logout()" class="w-full bg-rose-950/50 hover:bg-rose-900/40 text-rose-400 border border-rose-900/50 py-3 rounded-xl font-semibold text-xs transition duration-500">
                            Keluar (Logout)
                        </button>
                        ${adminButtons}
                    </div>
                </div>
            `;
        });
    }
}

/**
 * Membuka jendela dialog interaktif untuk mengambil ayat-ayat spesifik dari Alkitab digital.
 */
function openBibleSearch(isBack = false) {
    if (!isBack) pushNavState('openBibleSearch');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Alkitab Digital";
    triggerPageTransition();

    main.innerHTML = `
        <div class="space-y-4">
            <div class="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex items-center gap-2 shadow-sm">
                <select id="bibleBook" class="flex-1 p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none">
                    ${BIBLE_BOOKS.map(b => `<option value="${b.code}">${b.name}</option>`).join('')}
                </select>
                <input type="number" id="bibleChapter" value="1" min="1" max="150" class="w-16 p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none text-center" placeholder="Pasal">
                <button onclick="fetchBibleVerse()" class="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2.5 rounded-xl text-xs font-semibold transition duration-500 whitespace-nowrap">Muat</button>
            </div>
            <div id="bibleResult" class="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-xs text-slate-300 leading-relaxed min-h-[250px] shadow-sm">
                Silakan pilih kitab dan pasal di atas lalu tekan tombol Muat.
            </div>
        </div>
    `;
}

/**
 * Melakukan permintaan pengambilan teks referensi Alkitab dari sumber eksternal API.
 */
async function fetchBibleVerse() {
    const bookCode = document.getElementById("bibleBook").value;
    const chapter = document.getElementById("bibleChapter").value;
    const bookObj = BIBLE_BOOKS.find(b => b.code === bookCode);
    const resultArea = document.getElementById("bibleResult");

    resultArea.innerHTML = `<p class="text-center text-purple-400 py-10 animate-pulse">Memuat ${bookObj.name} Pasal ${chapter}...</p>`;

    try {
        const response = await fetch(`https://api-alkitab.herokuapp.com/v2/passage/${bookCode}/${chapter}?ver=tb`);
        if (!response.ok) throw new Error("Gagal mengambil data dari server");
        const result = await response.json();

        if (result && result.data && result.data.verses && result.data.verses.length > 0) {
            let htmlContent = `<h5 class="font-bold text-purple-400 mb-3 text-sm border-b border-slate-800 pb-1">${bookObj.name} Pasal ${chapter}</h5>`;
            result.data.verses.forEach(v => {
                htmlContent += `<p class="text-[11px] leading-relaxed mb-1.5"><strong class="text-purple-300">${v.verse}.</strong> ${v.text}</p>`;
            });
            resultArea.innerHTML = htmlContent;
        } else {
            throw new Error("Ayat tidak ditemukan");
        }
    } catch (err) {
        resultArea.innerHTML = `
            <div class="space-y-3">
                <div class="bg-amber-950/40 border border-amber-900/40 p-3 rounded-xl">
                    <p class="text-[11px] text-amber-300">ℹ️ Server Alkitab online sedang dalam pemeliharaan.</p>
                </div>
                <h5 class="font-bold text-purple-400 mb-2">${bookObj.name} Pasal ${chapter}</h5>
                <p class="text-[11px] leading-relaxed text-slate-400 italic">Silakan coba beberapa saat lagi atau hubungi admin.</p>
            </div>
        `;
    }
}

/**
 * Menyajikan tampilan direktori pendaftaran administrasi layanan publik serta informasi peribadatan jemaat.
 */
function openCategoriesMenu(isBack = false) {
    if (!isBack) pushNavState('openCategoriesMenu');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Layanan & Info Sekretariat";
    triggerPageTransition();

    main.innerHTML = `
        <div class="space-y-4">
            <div class="bg-amber-950/40 border border-amber-900/40 p-4 rounded-xl shadow-inner">
                <p class="text-xs text-amber-200 leading-relaxed text-center">Pilih layanan administrasi atau lihat informasi jadwal pelayanan gereja.</p>
            </div>
            <div class="grid grid-cols-1 gap-3 mt-4">
                <div onclick="openSuratSubMenu()" class="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-4 cursor-pointer hover:border-amber-500 transition duration-500 shadow-sm animate-card-hover group">
                    <div class="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center text-2xl group-hover:bg-amber-500/20 transition">✉️</div>
                    <div>
                        <h4 class="text-sm font-bold text-white mb-1">Layanan Surat Menyurat</h4>
                        <p class="text-[10px] text-slate-400">Pengajuan surat keterangan, pindah, atau pengantar sakramen.</p>
                    </div>
                </div>
                <div onclick="openDutyRoster()" class="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-4 cursor-pointer hover:border-indigo-500 transition duration-500 shadow-sm animate-card-hover group">
                    <div class="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center text-2xl group-hover:bg-indigo-500/20 transition">📋</div>
                    <div>
                        <h4 class="text-sm font-bold text-white mb-1">Jadwal Petugas Pelayanan</h4>
                        <p class="text-[10px] text-slate-400">Cek jadwal tugas Presbiter, Kantoria, Organis, dan lainnya.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Menyusun subkategori pembuatan dokumen pengajuan surat.
 */
function openSuratSubMenu(isBack = false) {
    if (!isBack) pushNavState('openSuratSubMenu');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Layanan Surat";
    triggerPageTransition();

    main.innerHTML = `
        <div class="space-y-4">
            <div class="bg-amber-950/40 border border-amber-900/40 p-3 rounded-xl">
                <p class="text-xs text-amber-200">Pilih jenis layanan surat menyurat yang Anda butuhkan di bawah ini, atau cek menu <a href="javascript:void(0)" onclick="openDownloadCenter()" class="font-bold text-amber-400 underline hover:text-amber-300 transition">Download</a> secara berkala.</p>
            </div>
            <div class="space-y-3">
                <div class="bg-slate-900 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between shadow-sm">
                    <div>
                        <h4 class="text-xs font-bold text-white">✉️ Surat Keterangan Jemaat / Pindah</h4>
                        <p class="text-[10px] text-slate-400">Pengajuan surat aktif, pindah gereja, dll.</p>
                    </div>
                    <button onclick="checkAuthBeforeAction(() => openSuratForm('Surat Keterangan / Pindah'))" class="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition duration-500 shrink-0 ml-2">Buat Pengajuan</button>
                </div>
                <div class="bg-slate-900 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between shadow-sm">
                    <div>
                        <h4 class="text-xs font-bold text-white">⛪ Pengantar Sakramen & Nikah</h4>
                        <p class="text-[10px] text-slate-400">Pendaftaran Baptis, Sidi, atau Pemberkatan.</p>
                    </div>
                    <button onclick="checkAuthBeforeAction(() => openSuratForm('Pengantar Sakramen / Nikah'))" class="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition duration-500 shrink-0 ml-2">Buat Pengajuan</button>
                </div>
                <div class="bg-slate-900 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between shadow-sm">
                    <div>
                        <h4 class="text-xs font-bold text-white">📄 Surat Rekomendasi Umum</h4>
                        <p class="text-[10px] text-slate-400">Keperluan beasiswa, urusan kampus, dll.</p>
                    </div>
                    <button onclick="checkAuthBeforeAction(() => openSuratForm('Surat Rekomendasi Umum'))" class="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition duration-500 shrink-0 ml-2">Buat Pengajuan</button>
                </div>
                <div class="bg-slate-900 border border-slate-800 p-3.5 rounded-xl flex items-center justify-between shadow-sm">
                    <div>
                        <h4 class="text-xs font-bold text-white">📄 Izin Penggunaan Fasilitas / Inventaris</h4>
                        <p class="text-[10px] text-slate-400">Keperluan penggunaan fasilitas dan inventaris Gereja.</p>
                    </div>
                    <button onclick="checkAuthBeforeAction(() => openSuratForm('Izin Penggunaan Fasilitas / Inventaris'))" class="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition duration-500 shrink-0 ml-2">Buat Pengajuan</button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Mengambil dan menampilkan jadwal distribusi pelayanan beserta pemberitahuan pribadi.
 */
async function openDutyRoster(isBack = false) {
    if (!isBack) pushNavState('openDutyRoster');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Jadwal Petugas Pelayanan";
    triggerPageTransition();

    main.innerHTML = `
        <div class="space-y-4">
            <button onclick="openCategoriesMenu(true)" class="text-xs text-purple-400 font-semibold mb-2 flex items-center gap-1">
                <i class="fa-solid fa-arrow-left"></i> Kembali ke Menu Sekretariat
            </button>
            <div id="myDutyBanner"></div>
            <div class="bg-indigo-950/40 border border-indigo-900/40 p-3 rounded-xl flex items-center gap-3 shadow-sm">
                <span class="text-2xl">📋</span>
                <p class="text-xs text-indigo-200 leading-relaxed">Jadwal pelayanan jemaat berdasarkan sesi ibadah.</p>
            </div>
            <div id="lastUpdateInfo" class="text-center hidden pt-1"></div>
            <div id="dutyContainer" class="space-y-4 pb-10">
                <p class="text-xs text-slate-400 text-center py-6 animate-pulse">Memuat jadwal pelayanan...</p>
            </div>
        </div>
    `;

    try {
        const response = await fetch(`${SCRIPT_URL}?action=getDutyRoster`);
        const result = await response.json();
        const container = document.getElementById("dutyContainer");
        const banner = document.getElementById("myDutyBanner");
        const duties = result.data || [];
        window.indexActiveRoster = duties;

        if (duties.length === 0) {
            container.innerHTML = `<p class="text-xs text-slate-400 text-center py-6">Belum ada jadwal pelayanan diterbitkan.</p>`;
            return;
        }

        let latestTimeMs = 0;
        const groupedRoster = {};

        duties.forEach(d => {
            if (d.timestamp) {
                const ms = new Date(d.timestamp).getTime();
                if (ms > latestTimeMs) latestTimeMs = ms;
            }
            const eventKey = `${d.tanggal}|${d.jenis_ibadah}`;
            if (!groupedRoster[eventKey]) {
                groupedRoster[eventKey] = { tanggal: d.tanggal, jenis_ibadah: d.jenis_ibadah, kategori: {} };
            }
            if (!groupedRoster[eventKey].kategori[d.kategori_tugas]) {
                groupedRoster[eventKey].kategori[d.kategori_tugas] = [];
            }
            groupedRoster[eventKey].kategori[d.kategori_tugas].push({ nama: d.nama_petugas, jam: d.waktu });
        });

        if (latestTimeMs > 0) {
            const dateObj = new Date(latestTimeMs);
            const formatWaktu = dateObj.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' - ' + dateObj.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';
            const updateDiv = document.getElementById("lastUpdateInfo");
            updateDiv.innerHTML = `<span class="bg-slate-900 border border-slate-800 text-purple-400 text-[10px] px-3 py-1.5 rounded-full font-bold inline-block shadow-sm">🔄 Terakhir Diperbarui: ${formatWaktu}</span>`;
            updateDiv.classList.remove("hidden");
        }

        const currentUserObj = window.currentUser || JSON.parse(localStorage.getItem("user_gereja") || "null");

        container.innerHTML = Object.values(groupedRoster).map(event => {
            const dateObj = new Date(event.tanggal);
            const formatTgl = !isNaN(dateObj) ? dateObj.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }) : event.tanggal;

            const myMatchedDuties = currentUserObj && currentUserObj.nama_lengkap
                ? duties.filter(d =>
                    d.tanggal === event.tanggal &&
                    d.jenis_ibadah === event.jenis_ibadah &&
                    (d.nama_petugas || "").toLowerCase().includes(currentUserObj.nama_lengkap.toLowerCase()) &&
                    !(d.nama_petugas || "").toLowerCase().includes(`@${currentUserObj.nama_lengkap.toLowerCase()}`)
                )
                : [];

            let myConfirmationBoxHtml = "";
            if (myMatchedDuties.length > 0) {
                myConfirmationBoxHtml = `
                    <div class="mt-4 pt-3 border-t border-slate-800 space-y-2">
                        <p class="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                            <i class="fa-solid fa-user-check"></i> Konfirmasi Kehadiran Anda
                        </p>
                        ${myMatchedDuties.map(task => {
                            const isReady = canConfirmAttendanceNow(task.tanggal, task.waktu);
                            const encodedTask = encodeURIComponent(JSON.stringify(task));
                            const btnClass = isReady
                                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                                : "bg-amber-500/90 hover:bg-amber-600 text-slate-950";
                            const btnLabel = isReady
                                ? "✅ Konfirmasi Kehadiran"
                                : "🔁 Ajukan Batal / Tukar (Menunggu Waktu Hadir)";

                            return `
                                <div class="bg-slate-950/90 border border-emerald-500/30 rounded-xl p-2.5 flex flex-col gap-1.5">
                                    <div class="flex justify-between items-center text-[11px]">
                                        <span class="font-bold text-white">${task.kategori_tugas}</span>
                                        <span class="text-[10px] text-slate-400">${task.waktu || "-"}</span>
                                    </div>
                                    <button type="button" onclick="openIndexKonfModal('${encodedTask}', ${isReady})" class="w-full ${btnClass} font-bold py-2 px-3 rounded-lg text-[11px] transition shadow-sm flex items-center justify-center gap-1.5">
                                        ${btnLabel}
                                    </button>
                                </div>
                            `;
                        }).join("")}
                    </div>
                `;
            }

            return `
                <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-sm animate-card-hover">
                    <div class="border-b border-slate-800 pb-3 mb-3">
                        <h4 class="text-sm font-bold text-purple-400">${event.jenis_ibadah}</h4>
                        <p class="text-[11px] text-slate-400 mt-0.5">📅 ${formatTgl}</p>
                    </div>
                    <div class="space-y-4">
                        ${Object.keys(event.kategori).map(kat => {
                            const petugasSorted = event.kategori[kat].sort((a, b) => (a.jam || "").localeCompare(b.jam || ""));
                            return `
                            <div>
                                <span class="bg-indigo-900 text-indigo-300 text-[10px] px-2 py-0.5 rounded font-bold inline-block mb-2">${kat}</span>
                                <div class="text-[11px] text-slate-300 pl-1 space-y-1.5">
                                    ${petugasSorted.map(petugas => {
                                        const daftarNama = (petugas.nama || "").split(',').map(n => n.trim()).filter(n => n !== "");
                                        return daftarNama.map(namaIndividu => `
                                            <div class="flex items-start gap-1.5">
                                                <span class="text-slate-500 font-bold">-</span>
                                                <span>${namaIndividu} <span class="text-slate-500 text-[9px] font-normal ml-0.5">(${petugas.jam || ""})</span></span>
                                            </div>
                                        `).join('');
                                    }).join('')}
                                </div>
                            </div>
                            `;
                        }).join('')}
                    </div>
                    ${myConfirmationBoxHtml}
                </div>
            `;
        }).join('');

        const user = window.currentUser || JSON.parse(localStorage.getItem("user_gereja"));
        if (user && banner) {
            const myDuties = duties.filter(d => (d.nama_petugas || "").toLowerCase().includes(user.nama_lengkap.toLowerCase()) && !(d.nama_petugas || "").toLowerCase().includes(`@${user.nama_lengkap.toLowerCase()}`));

            if (myDuties.length > 0) {
                const nextDuty = myDuties[0];
                const dateObj = new Date(nextDuty.tanggal);
                const formatTgl = !isNaN(dateObj) ? dateObj.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : nextDuty.tanggal;

                banner.innerHTML = `
                    <div class="bg-gradient-to-r from-amber-600 to-orange-500 p-4 rounded-2xl shadow-lg border border-amber-400 text-white animate-slide-in mb-4">
                        <div class="flex items-center gap-2 mb-1.5">
                            <span class="text-lg">🔔</span>
                            <h4 class="text-xs font-bold uppercase tracking-wider">Pengingat Tugas!</h4>
                        </div>
                        <p class="text-[11px] leading-relaxed">Syalom <b>${user.nama_lengkap}</b>, Anda terjadwal untuk tugas <b>${nextDuty.kategori_tugas}</b> pada <b>${nextDuty.jenis_ibadah}</b> (${formatTgl}). Persiapkan diri Anda.</p>
                    </div>
                `;
            } else {
                banner.innerHTML = "";
            }

            let swapBannerHtml = "";
            const myName = user.nama_lengkap.toLowerCase();

            const asReplacement = duties.filter(r => (r.nama_petugas || "").toLowerCase().includes(`@${myName}`));
            asReplacement.forEach(task => {
                const peminta = (task.nama_petugas || "").split('(')[0].trim();
                swapBannerHtml += `
                    <div class="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 rounded-2xl shadow-lg border border-blue-400 text-white animate-slide-in mb-4">
                        <div class="flex items-center gap-2 mb-1.5">
                            <span class="text-lg">🤝</span>
                            <h4 class="text-xs font-bold uppercase tracking-wider">Permintaan Ganti Tugas</h4>
                        </div>
                        <p class="text-[11px] leading-relaxed">Syalom <b>${user.nama_lengkap}</b>, Anda diminta oleh <b>${peminta}</b> untuk menggantikannya bertugas sebagai <b>${task.kategori_tugas}</b> pada <b>${task.jenis_ibadah}</b> (${task.tanggal}).</p>
                    </div>
                `;
            });

            const asRequester = duties.filter(r => {
                if (!r.nama_petugas) return false;
                const names = r.nama_petugas.split(',');
                return names.some(n => {
                    const cleanName = n.split('(')[0].trim().toLowerCase();
                    const hasSwapOrAbsent = n.includes('(Tukar') || n.includes('(Tidak Hadir');
                    return cleanName === myName && hasSwapOrAbsent;
                });
            });

            asRequester.forEach(task => {
                const match = (task.nama_petugas || "").match(/@([a-zA-Z0-9\s.]+)(?=\s-|\)|$)/);
                const pengganti = match ? match[1].trim() : "seseorang";
                const isAbsentOnly = (task.nama_petugas || "").includes('(Tidak Hadir');
                const pesan = isAbsentOnly
                    ? `Anda telah mengonfirmasi <b>Berhalangan (Tidak Hadir)</b> untuk tugas <b>${task.kategori_tugas}</b> pada <b>${task.jenis_ibadah}</b> (${task.tanggal}).`
                    : `Anda telah meminta pertukaran jadwal. Anda akan digantikan oleh <b>${pengganti}</b> untuk tugas <b>${task.kategori_tugas}</b> pada <b>${task.jenis_ibadah}</b> (${task.tanggal}).`;

                swapBannerHtml += `
                    <div class="bg-gradient-to-r from-rose-600 to-red-500 p-4 rounded-2xl shadow-lg border border-rose-400 text-white animate-slide-in mb-4">
                        <div class="flex items-center gap-2 mb-1.5">
                            <span class="text-lg">🔁</span>
                            <h4 class="text-xs font-bold uppercase tracking-wider">Status Berhalangan / Tukar</h4>
                        </div>
                        <p class="text-[11px] leading-relaxed">${pesan}</p>
                    </div>
                `;
            });

            if (swapBannerHtml !== "") banner.innerHTML += swapBannerHtml;
        }
    } catch (err) {
        const container = document.getElementById("dutyContainer");
        if (container) container.innerHTML = `<p class="text-xs text-rose-400 text-center py-6">Gagal memuat jadwal pelayanan.</p>`;
    }
}

/**
 * Form pengajuan surat.
 */
function openSuratForm(jenisSurat, isBack = false) {
    if (!isBack) pushNavState('openSuratForm', [jenisSurat]);
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Form " + jenisSurat;
    triggerPageTransition();

    let user = {};
    try {
        const savedUser = localStorage.getItem("user_gereja") || localStorage.getItem("currentUser");
        if (savedUser) user = JSON.parse(savedUser);
    } catch (e) {}

    main.innerHTML = `
        <div class="space-y-4">
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3">
                <h3 class="text-sm font-bold text-white border-b border-slate-800 pb-2">Formulir ${jenisSurat}</h3>
                <input type="hidden" id="jenisSuratVal" value="${jenisSurat}">
                <div>
                    <label class="text-[10px] text-slate-400 block mb-1">Nama Lengkap</label>
                    <input type="text" id="inputNama" value="${user.nama_lengkap || ''}" class="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white" readonly>
                </div>
                <div>
                    <label class="text-[10px] text-slate-400 block mb-1">Nomor WhatsApp Aktif</label>
                    <input type="text" id="inputWa" value="${user.no_whatsapp || ''}" class="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white" placeholder="Contoh: 08123456789">
                </div>
                <div>
                    <label class="text-[10px] text-slate-400 block mb-1">Keterangan / Keperluan Detail</label>
                    <textarea id="inputKeterangan" rows="3" class="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white" placeholder="Tuliskan detail atau tujuan pengajuan surat ini..."></textarea>
                </div>
                <button onclick="submitAndRedirectWA()" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-lg transition duration-500">
                    Simpan & Kirim Konfirmasi ke WA Sekretariat
                </button>
            </div>
        </div>
    `;
}

/**
 * Menyimpan pengajuan surat dan mengarahkan ke WhatsApp Sekretariat.
 */
function submitAndRedirectWA() {
    const jenisSurat = document.getElementById("jenisSuratVal").value;
    const nama = document.getElementById("inputNama").value;
    const wa = document.getElementById("inputWa").value;
    const keterangan = document.getElementById("inputKeterangan").value;

    let user = {};
    try {
        const savedUser = localStorage.getItem("user_gereja") || localStorage.getItem("currentUser");
        if (savedUser) user = JSON.parse(savedUser);
    } catch (e) {}

    if (!wa || !keterangan) {
        showToast("Mohon lengkapi nomor WhatsApp dan keterangan keperluan Anda.", "error");
        return;
    }

    showToast("Menyimpan data pengajuan...");

    const payload = {
        action: "submitSuratRequest",
        id_user: user.id || "Tamu",
        nama_lengkap: nama,
        jenis_surat: jenisSurat,
        keterangan: keterangan,
        no_whatsapp: wa
    };

    fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(() => {
        const pesanWa = `Shalom Sekretariat Gereja,%0A%0ASaya ingin mengajukan permohonan surat:%0A` +
            `- *Jenis*: ${encodeURIComponent(jenisSurat)}%0A` +
            `- *Nama*: ${encodeURIComponent(nama)}%0A` +
            `- *No WA*: ${encodeURIComponent(wa)}%0A` +
            `- *Keterangan*: ${encodeURIComponent(keterangan)}%0A%0AMohon bantuannya untuk diproses. Terima kasih.`;

        window.open(`https://wa.me/${waNomorSekretariat}?text=${pesanWa}`, '_blank');
        switchTab('home');
    })
    .catch(() => {
        showToast("Gagal mengirim data.", "error");
    });
}

/**
 * Kanal YouTube JPO.
 */
function openVideosMenu(isBack = false) {
    if (!isBack) pushNavState('openVideosMenu');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Kanal Youtube JPO";
    triggerPageTransition();
    main.innerHTML = `
        <div class="space-y-4">
            <div class="bg-sky-950/40 border border-sky-900/40 p-3 rounded-xl mb-4 flex items-center justify-between gap-3">
                <p class="text-xs text-sky-200">Selengkapnya kunjungi channel JPO</p>
                <a href="https://www.youtube.com/@GMITPNIELOebobo" target="_blank" class="shrink-0 hover:scale-105 transition-transform duration-200">
                    <img src="button.ico" alt="Buka YouTube" class="h-14 w-auto object-contain animate-bounce">
                </a>
            </div>
            <div class="grid grid-cols-1 landscape:sm:grid-cols-2 gap-4">
                <div class="bg-slate-900 border border-slate-800 p-3 rounded-2xl space-y-2 shadow-sm">
                    <h4 class="text-xs font-bold text-white">Ekspresif</h4>
                    <div class="relative w-full aspect-video rounded-lg overflow-hidden bg-black">
                        <iframe class="w-full h-full" src="https://www.youtube.com/embed/KyYWzaNAZxY?list=PLAxMCJ5BwwFSroLQBQBgRUrrH0GkvU4v6" title="Live Stream" frameborder="0" allowfullscreen></iframe>
                    </div>
                </div>
                <div class="bg-slate-900 border border-slate-800 p-3 rounded-2xl space-y-2 shadow-sm">
                    <h4 class="text-xs font-bold text-white">Cuplikan Video - Pniel Oebobo</h4>
                    <div class="relative w-full aspect-video rounded-lg overflow-hidden bg-black">
                        <iframe class="w-full h-full" src="https://www.youtube.com/embed/crC4ssoP9SI" title="YouTube video" frameborder="0" allowfullscreen></iframe>
                    </div>
                </div>
                <div class="bg-slate-900 border border-slate-800 p-3 rounded-2xl space-y-2 flex flex-col items-center shadow-sm landscape:sm:col-span-2">
                    <h4 class="text-xs font-bold text-white w-full">📱 Cuplikan Singkat (Shorts)</h4>
                    <div class="relative w-[250px] aspect-[9/16] rounded-lg overflow-hidden bg-black">
                        <iframe class="w-full h-full" src="https://www.youtube.com/embed/zFOv9Gy7Q7w" title="YouTube Shorts" frameborder="0" allowfullscreen></iframe>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Galeri foto jemaat.
 */
async function openGaleryMenu(isBack = false) {
    if (!isBack) pushNavState('openGaleryMenu');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Galeri Foto Jemaat";
    triggerPageTransition();

    main.innerHTML = `
        <div class="space-y-4">
            <div class="bg-slate-900 border border-slate-800 p-3 rounded-2xl space-y-2 text-xs shadow-sm">
                <div class="grid grid-cols-2 gap-2">
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1">Filter Kategorial</label>
                        <select id="filterKategorial" onchange="filterGallery()" class="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none">
                            <option value="">Semua Kategorial</option>
                            <option value="Lansia">Lansia</option>
                            <option value="PKB">PKB (Kaum Bapak)</option>
                            <option value="PW">PW (Kaum Wanita)</option>
                            <option value="Pemuda">Pemuda</option>
                            <option value="Remaja">Remaja</option>
                            <option value="Anak">Anak / SM</option>
                            <option value="Others">Others</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-[10px] text-slate-400 mb-1">Filter Momen</label>
                        <select id="filterMoment" onchange="filterGallery()" class="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none">
                            <option value="">Semua Momen</option>
                            <option value="Natal">Natal</option>
                            <option value="Tahun Baru">Tahun Baru</option>
                            <option value="Paskah">Paskah</option>
                            <option value="Ultah Gereja">Ultah Gereja</option>
                            <option value="Others">Others</option>
                        </select>
                    </div>
                </div>
                <div>
                    <label class="block text-[10px] text-slate-400 mb-1">Filter Berdasarkan Tanggal</label>
                    <input type="date" id="filterDate" onchange="filterGallery()" class="w-full p-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none">
                </div>
            </div>
            <div id="galleryGrid" class="grid grid-cols-4 landscape:sm:grid-cols-6 gap-2">
                <p class="col-span-full text-xs text-slate-400 text-center py-10 animate-pulse">Memuat galeri foto...</p>
            </div>
        </div>

        <div id="lightboxModal" class="fixed inset-0 bg-black/95 z-[99999] hidden flex items-center justify-center p-4" onclick="closeLightbox(event)">
            <div class="relative max-w-lg landscape:max-w-3xl w-full flex flex-col items-center justify-center" onclick="event.stopPropagation()">
                <button onclick="closeLightbox()" class="absolute -top-6 right-0 bg-rose-600 hover:bg-rose-700 text-white w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold shadow-2xl border-2 border-white z-50 transition duration-500 active:scale-95">✕</button>
                <button onclick="slidePhoto(-1)" class="absolute -left-3 sm:-left-12 top-1/2 -translate-y-1/2 bg-slate-800/80 hover:bg-slate-700 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold shadow-xl border border-slate-600 z-40 transition duration-500 active:scale-95">❮</button>
                <img id="lightboxImg" src="" onclick="slidePhoto(1)" class="max-h-[75vh] w-auto max-w-full object-contain rounded-xl shadow-2xl border border-slate-800 bg-black cursor-pointer">
                <button onclick="slidePhoto(1)" class="absolute -right-3 sm:-right-12 top-1/2 -translate-y-1/2 bg-slate-800/80 hover:bg-slate-700 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold shadow-xl border border-slate-600 z-40 transition duration-500 active:scale-95">❯</button>
                <p id="lightboxCaption" class="text-xs text-slate-300 mt-3 text-center font-medium px-2 truncate w-full"></p>
            </div>
        </div>
    `;

    try {
        const response = await fetch(`${SCRIPT_URL}?action=getGallery`);
        const result = await response.json();
        window.allGalleryData = result.gallery || [];
        renderGallery(window.allGalleryData);
    } catch (err) {
        document.getElementById("galleryGrid").innerHTML = `<p class="col-span-full text-xs text-rose-400 text-center">Gagal memuat galeri.</p>`;
    }
}

function renderGallery(photos) {
    currentActiveGallery = photos;
    const grid = document.getElementById("galleryGrid");
    if (!grid) return;

    if (photos.length === 0) {
        grid.innerHTML = `<p class="col-span-full text-xs text-slate-400 text-center py-10">Tidak ada foto yang sesuai dengan filter.</p>`;
        return;
    }

    grid.innerHTML = photos.map((p, index) => {
        const r = p.reactions || {};
        const safeUrl = p.url ? `https://wsrv.nl/?url=${encodeURIComponent(p.url)}&w=600&fit=cover` : '';

        return `
        <div class="bg-white p-1.5 pb-2 rounded shadow-md cursor-pointer transform animate-card-hover border border-slate-200 flex flex-col justify-between">
            <div onclick="openLightbox(${index})" class="aspect-square bg-slate-100 overflow-hidden rounded-sm">
                <img src="${safeUrl}" class="w-full h-full object-cover" loading="lazy">
            </div>
            <p class="text-[9px] text-slate-800 font-serif text-center truncate mt-1 px-0.5">${p.judul}</p>
            <div class="mt-1 pt-1 border-t border-slate-100 flex justify-center">
                <button onclick="handleReactionAndRefresh('galeri', '${p.id}', '❤️')" class="text-[10px] bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-rose-600 px-2 py-1 rounded-lg transition duration-500 flex items-center justify-center border border-slate-200 hover:border-rose-200 w-full">
                    ❤️ ${r["❤️"] ? `<span class="text-[10px] font-bold text-rose-500 ml-1">${r["❤️"]}</span>` : '<span class="ml-1">Suka</span>'}
                </button>
            </div>
        </div>
        `;
    }).join('');
}

function filterGallery() {
    const kategorialVal = document.getElementById("filterKategorial").value;
    const momentVal = document.getElementById("filterMoment").value;
    const dateVal = document.getElementById("filterDate").value;

    let filtered = window.allGalleryData || [];
    if (kategorialVal) filtered = filtered.filter(p => p.kategorial === kategorialVal);
    if (momentVal) filtered = filtered.filter(p => p.moment === momentVal);
    if (dateVal) filtered = filtered.filter(p => p.tanggal === dateVal);
    renderGallery(filtered);
}

function openLightbox(index, isBack = false) {
    if (!isBack) pushNavState('openLightbox', [index]);
    currentPhotoIndex = index;
    const photo = currentActiveGallery[currentPhotoIndex];
    if (!photo) return;
    const safeLargeUrl = photo.url ? `https://wsrv.nl/?url=${encodeURIComponent(photo.url)}&w=1200` : '';
    document.getElementById("lightboxImg").src = safeLargeUrl;
    document.getElementById("lightboxCaption").innerText = `${photo.judul} (${photo.tanggal || '-'})`;
    document.getElementById("lightboxModal").classList.remove("hidden");
}

function closeLightbox(event, fromPopState = false) {
    if (!event || event.target.id === "lightboxModal" || event.target.tagName === "BUTTON") {
        document.getElementById("lightboxModal").classList.add("hidden");
        if (fromPopState !== true) history.back();
    }
}

function slidePhoto(direction) {
    currentPhotoIndex += direction;
    if (currentPhotoIndex < 0) currentPhotoIndex = currentActiveGallery.length - 1;
    else if (currentPhotoIndex >= currentActiveGallery.length) currentPhotoIndex = 0;
    const photo = currentActiveGallery[currentPhotoIndex];
    if (!photo) return;
    const safeLargeUrl = photo.url ? `https://wsrv.nl/?url=${encodeURIComponent(photo.url)}&w=1200` : '';
    document.getElementById("lightboxImg").src = safeLargeUrl;
    document.getElementById("lightboxCaption").innerText = `${photo.judul} (${photo.tanggal || '-'})`;
}

/**
 * Renungan & Ayat Emas.
 */
async function openBibleMenu(isBack = false) {
    if (!isBack) pushNavState('openBibleMenu');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Renungan & Ayat Emas";
    triggerPageTransition();

    main.innerHTML = `<div class="space-y-4"><div class="text-center py-10 text-slate-500 dark:text-slate-400 text-sm animate-pulse">Memuat renungan hari ini...</div></div>`;

    try {
        const res = await fetch(SCRIPT_URL + "?action=getLatestRenungan");
        const json = await res.json();

        if (json.status === "success" && json.data) {
            const item = json.data;
            const rawText = item.renungan || "";
            const lines = rawText.split("\n").filter(l => l.trim() !== "");

            let formattedHtml = "";
            if (lines.length > 0) {
                const judul = `<h4 class="font-bold text-slate-900 dark:text-white text-base mb-3">${lines[0]}</h4>`;
                let isiTengah = "";
                let quote = "";
                if (lines.length > 2) {
                    quote = `<blockquote class="border-l-2 border-purple-600 dark:border-purple-500 pl-3 italic text-purple-700 dark:text-purple-200/90 my-3 text-xs">"${lines[lines.length - 1]}"</blockquote>`;
                    isiTengah = lines.slice(1, lines.length - 1).join("<br><br>");
                } else if (lines.length === 2) {
                    isiTengah = lines[1];
                }
                formattedHtml = `${judul}<div class="space-y-2 text-slate-700 dark:text-slate-300">${isiTengah}</div>${quote}`;
            } else {
                formattedHtml = "Belum ada isi renungan.";
            }

            main.innerHTML = `
                <div class="space-y-4">
                    <div class="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-slate-900 border border-emerald-300 dark:border-emerald-500/40 p-5 rounded-2xl text-center space-y-3 shadow-md">
                        <span class="bg-emerald-200 text-emerald-800 dark:bg-emerald-900/80 dark:text-emerald-300 text-[10px] px-2.5 py-1 rounded-full font-semibold">✨ Ayat Emas Harian (${item.tanggal ? new Date(item.tanggal).toLocaleDateString('id-ID', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}) : ''})</span>
                        <blockquote class="text-sm text-slate-800 dark:text-slate-100 italic leading-relaxed font-serif">"${item.isi_ayat}"</blockquote>
                        <p class="text-xs font-bold text-emerald-700 dark:text-emerald-400">— ${item.ayat_harian} —</p>
                    </div>
                    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-3 shadow-md">
                        <div class="flex items-center space-x-2">
                            <span class="bg-purple-100 text-purple-800 dark:bg-purple-900/80 dark:text-purple-300 text-[10px] px-2.5 py-1 rounded-full font-semibold">✝️ Renungan Harian</span>
                        </div>
                        <div class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-2 font-sans">${formattedHtml}</div>
                    </div>
                </div>
            `;
        } else {
            main.innerHTML = `<div class="space-y-4"><div class="text-center py-10 text-slate-500 dark:text-slate-400 text-sm">Belum ada renungan yang dipublikasikan hari ini.</div></div>`;
        }
    } catch (err) {
        main.innerHTML = `<div class="space-y-4"><div class="text-center py-10 text-rose-500 dark:text-rose-400 text-sm">Gagal memuat data renungan.</div></div>`;
    }
}

/**
 * Siaran langsung ibadah.
 */
function openLivestreamsMenu(isBack = false) {
    if (!isBack) pushNavState('openLivestreamsMenu');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Siaran Langsung Ibadah";
    triggerPageTransition();
    main.innerHTML = `
        <div class="space-y-4">
            <div class="bg-orange-950/40 border border-orange-900/40 p-3 rounded-xl flex justify-between items-center shadow-sm">
                <p class="text-xs text-orange-200">Video siaran langsung Ibadah Minggu akan mulai secara otomatis dan real-time pada setiap Ibadah Utama ke-2 Pukul 08:00 WITA.</p>
                <span class="bg-rose-600 text-white text-[9px] px-2 py-0.5 rounded-full font-bold animate-pulse shadow-lg shadow-rose-600/50">LIVE</span>
            </div>
            <div class="bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-2 shadow-lg">
                <h4 class="text-xs font-bold text-white">Live Streaming Ibadah Minggu Pniel Oebobo</h4>
                <div class="relative w-full aspect-video rounded-lg overflow-hidden bg-black">
                    <iframe class="w-full h-full" src="https://www.youtube.com/embed/live_stream?channel=UCZ3-3qhAyR8mDb6VTeJOXtA" title="Live Stream" frameborder="0" allowfullscreen></iframe>
                </div>
            </div>
        </div>
    `;
}

/**
 * Statistik & Demografi.
 */
function openStatistikMenu(isBack = false) {
    if (!isBack) pushNavState('openStatistikMenu');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Statistik & Demografi";
    triggerPageTransition();
    main.innerHTML = `
        <div class="space-y-4">
            <div id="statsContainer" class="space-y-4">
                <div class="bg-white p-12 rounded-2xl border border-slate-200 shadow-sm text-center">
                    <div class="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <p class="text-xs text-slate-400">Memuat data demografi gereja...</p>
                </div>
            </div>
        </div>
    `;
    loadStatisticsData();
}

async function loadStatisticsData() {
    const container = document.getElementById("statsContainer");
    if (!container) return;

    try {
        const res = await fetch(`${SCRIPT_URL}?action=getAllUsers`);
        const result = await res.json();
        const rawData = result.users || result.data || [];

        if (rawData.length === 0) {
            container.innerHTML = `<div class="bg-white p-6 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">Belum ada data jemaat.</div>`;
            return;
        }

        let dataList = [];
        if (Array.isArray(rawData[0])) {
            const headers = rawData[0].map(h => String(h).trim().toLowerCase());
            const idxVerified = headers.findIndex(h => h.includes('verif') || h.includes('status'));
            const idxGender = headers.findIndex(h => h.includes('gender') || h.includes('kelamin'));
            const idxLing = headers.findIndex(h => h.includes('lingkungan') || h.includes('ling'));
            const idxRayon = headers.findIndex(h => h.includes('rayon'));
            const idxMinat = headers.findIndex(h => h.includes('minat') || h.includes('komisi') || h.includes('pelayanan'));

            for (let i = 1; i < rawData.length; i++) {
                const row = rawData[i];
                dataList.push({
                    is_verified: idxVerified !== -1 ? String(row[idxVerified]) : "",
                    jenis_kelamin: idxGender !== -1 ? String(row[idxGender]) : "",
                    lingkungan: idxLing !== -1 ? String(row[idxLing]) : "",
                    rayon: idxRayon !== -1 ? String(row[idxRayon]) : "",
                    minat_pelayanan: idxMinat !== -1 ? String(row[idxMinat]) : ""
                });
            }
        } else {
            dataList = rawData.map(item => ({
                is_verified: item.is_verified || item[13] || "",
                jenis_kelamin: item.jenis_kelamin || item[16] || "",
                lingkungan: item.lingkungan || item[5] || "",
                rayon: item.rayon || item[6] || "",
                minat_pelayanan: item.minat_pelayanan || item[12] || ""
            }));
        }

        const totalJemaat = dataList.length;
        const verifiedCount = dataList.filter(item => {
            const v = String(item.is_verified || "").trim().toLowerCase();
            return v === "verified" || v === "true" || v === "terverifikasi";
        }).length;

        const pendingCount = totalJemaat - verifiedCount;
        const verifiedPercent = totalJemaat > 0 ? Math.round((verifiedCount / totalJemaat) * 100) : 0;

        const genderMap = { "Laki-laki": 0, "Perempuan": 0, "Belum Diisi": 0 };
        dataList.forEach(item => {
            const g = String(item.jenis_kelamin || "").trim().toLowerCase();
            if (g.startsWith("l") || g.includes("pria") || g.includes("laki")) genderMap["Laki-laki"]++;
            else if (g.startsWith("p") || g.includes("wanita") || g.includes("perempuan")) genderMap["Perempuan"]++;
            else genderMap["Belum Diisi"]++;
        });

        const lingkunganMap = {};
        for (let i = 1; i <= 16; i++) lingkunganMap["Lingkungan " + i] = 0;
        lingkunganMap["Belum Ditentukan"] = 0;

        dataList.forEach(item => {
            let lingStr = String(item.lingkungan || "").trim();
            if (/^\d+$/.test(lingStr)) lingStr = "Lingkungan " + lingStr;
            let lingKey = "Belum Ditentukan";
            if (lingStr && lingStr !== "-") {
                const match = lingStr.match(/(?:lingkungan\s*)?(\d+)/i);
                if (match && parseInt(match[1], 10) >= 1 && parseInt(match[1], 10) <= 16) {
                    lingKey = "Lingkungan " + parseInt(match[1], 10);
                } else {
                    lingKey = lingStr;
                }
            }
            if (lingkunganMap[lingKey] !== undefined) lingkunganMap[lingKey]++;
            else lingkunganMap[lingKey] = 1;
        });

        const minatMap = {};
        dataList.forEach(item => {
            const minatRaw = String(item.minat_pelayanan || "").trim();
            if (!minatRaw || minatRaw === "-") {
                minatMap["Belum Memilih"] = (minatMap["Belum Memilih"] || 0) + 1;
            } else {
                minatRaw.split(",").forEach(m => {
                    const cleanM = m.trim();
                    if (cleanM) minatMap[cleanM] = (minatMap[cleanM] || 0) + 1;
                });
            }
        });

        function renderBar(label, count, total, colorClass = "bg-purple-600") {
            const percent = total > 0 ? Math.round((count / total) * 100) : 0;
            return `
                <div class="space-y-1">
                    <div class="flex justify-between text-xs">
                        <span class="font-medium text-slate-700">${label}</span>
                        <span class="font-bold text-slate-900">${count} <span class="text-[10px] text-slate-400 font-normal">(${percent}%)</span></span>
                    </div>
                    <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div class="${colorClass} h-2.5 rounded-full transition-all duration-500" style="width: ${percent}%"></div>
                    </div>
                </div>
            `;
        }

        const warnaLingkungan = [
            "bg-red-500", "bg-orange-500", "bg-amber-500", "bg-yellow-500",
            "bg-lime-500", "bg-green-500", "bg-emerald-500", "bg-teal-500",
            "bg-cyan-500", "bg-sky-500", "bg-blue-500", "bg-indigo-500",
            "bg-violet-500", "bg-purple-500", "bg-fuchsia-500", "bg-pink-500", "bg-slate-400"
        ];

        const entriesLingkungan = Object.entries(lingkunganMap);
        let multiBarHtml = `
            <div class="space-y-2">
                <div class="flex justify-between text-xs font-semibold text-slate-700">
                    <span>Distribusi XVI Lingkungan</span>
                    <span>Total: ${totalJemaat} Jiwa</span>
                </div>
                <div class="w-full bg-slate-100 h-4 rounded-full overflow-hidden flex shadow-inner">
        `;

        entriesLingkungan.forEach(([ling, count], index) => {
            const percent = totalJemaat > 0 ? (count / totalJemaat) * 100 : 0;
            if (percent > 0) {
                const colorClass = warnaLingkungan[index % warnaLingkungan.length];
                multiBarHtml += `<div class="${colorClass} h-full transition-all duration-500" style="width: ${percent}%" title="${ling}: ${count} (${Math.round(percent)}%)"></div>`;
            }
        });

        multiBarHtml += `</div><div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-2 text-[10px]">`;
        entriesLingkungan.forEach(([ling, count], index) => {
            const percent = totalJemaat > 0 ? Math.round((count / totalJemaat) * 100) : 0;
            const colorClass = warnaLingkungan[index % warnaLingkungan.length];
            multiBarHtml += `
                <div class="flex items-center gap-1.5 bg-slate-50 p-1 rounded border border-slate-100">
                    <span class="w-2.5 h-2.5 rounded-full ${colorClass} shrink-0"></span>
                    <span class="truncate text-slate-600 font-medium">${ling}: <b class="text-slate-900">${count}</b> (${percent}%)</span>
                </div>
            `;
        });
        multiBarHtml += `</div></div>`;

        container.innerHTML = `
            <div class="grid grid-cols-2 gap-3">
                <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm animate-card-hover">
                    <p class="text-[11px] text-slate-500 font-medium">Total Jemaat</p>
                    <h3 class="text-2xl font-black text-slate-900 mt-1">${totalJemaat}</h3>
                    <p class="text-[10px] text-purple-600 mt-1 font-semibold">Terdaftar di Database</p>
                </div>
                <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm animate-card-hover">
                    <p class="text-[11px] text-slate-500 font-medium">Status Verifikasi</p>
                    <h3 class="text-2xl font-black text-emerald-600 mt-1">${verifiedPercent}%</h3>
                    <p class="text-[10px] text-slate-400 mt-1">${verifiedCount} Terverifikasi, ${pendingCount} Pending</p>
                </div>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h3 class="font-bold text-xs text-slate-900 border-b pb-2">👥 Demografi Jenis Kelamin</h3>
                <div class="space-y-3">
                    ${renderBar("Laki-laki", genderMap["Laki-laki"], totalJemaat, "bg-blue-500")}
                    ${renderBar("Perempuan", genderMap["Perempuan"], totalJemaat, "bg-pink-500")}
                </div>
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h3 class="font-bold text-xs text-slate-900 border-b pb-2">📍 Sebaran Per Lingkungan (XVI Lingkungan)</h3>
                ${multiBarHtml}
            </div>
            <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h3 class="font-bold text-xs text-slate-900 border-b pb-2">✨ Minat Pelayanan Jemaat</h3>
                <div class="space-y-3">
                    ${Object.entries(minatMap).map(([minat, count]) => renderBar(minat, count, totalJemaat, "bg-amber-500")).join('')}
                </div>
            </div>
        `;
    } catch (err) {
        container.innerHTML = `<div class="bg-white p-6 rounded-2xl border border-slate-200 text-center text-xs text-rose-500">Terjadi kesalahan koneksi server.</div>`;
    }
}

/**
 * Tentang Gereja.
 */
function openAboutPage(isBack = false) {
    if (!isBack) pushNavState('openAboutPage');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Tentang Gereja";
    triggerPageTransition();
    main.innerHTML = `
        <div class="space-y-4">
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3 text-xs shadow-sm">
                <div class="text-center pb-2 border-b border-slate-800">
                    <h3 class="font-bold text-sm text-purple-300">GMIT Jemaat Pniel Oebobo</h3>
                    <p class="text-slate-400 text-[11px] mt-1">📍 Jl. WJ Lalamentik No.15, Oebobo, Kota Kupang, NTT</p>
                </div>
                <div class="grid grid-cols-2 gap-2 pb-2 border-b border-slate-800">
                    <div>
                        <span class="text-slate-400 text-[10px] block">No. Telepon</span>
                        <span class="font-medium text-slate-200">(0380) 8084020 / 834130</span>
                    </div>
                    <div>
                        <span class="text-slate-400 text-[10px] block">Email Resmi</span>
                        <span class="font-medium text-slate-200">gerejapnieloebobo@gmail.com</span>
                    </div>
                </div>
            </div>
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3 text-xs shadow-sm">
                <h4 class="font-bold text-purple-400 border-b border-slate-800 pb-1">Pendeta</h4>
                <div class="flex items-center gap-3">
                    <div class="w-14 h-14 bg-purple-950 border border-purple-800 rounded-full flex items-center justify-center overflow-hidden shadow-inner">
                        <img src="pdttyas.png" alt="Pendeta" class="w-full h-full object-cover">
                    </div>
                    <div>
                        <p class="font-bold text-white text-sm">Pdt. Tentremingtyas Messakh, S.Si</p>
                        <p class="text-[11px] text-slate-400">Ketua Majelis Jemaat Pniel Oebobo</p>
                    </div>
                </div>
            </div>
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3 text-xs shadow-sm">
                <h4 class="font-bold text-purple-400 border-b border-slate-800 pb-1">Pendeta</h4>
                <div class="flex items-center gap-3">
                    <div class="w-14 h-14 bg-purple-950 border border-purple-800 rounded-full flex items-center justify-center overflow-hidden shadow-inner">
                        <img src="pdtmaria.png" alt="Pendeta" class="w-full h-full object-cover">
                    </div>
                    <div>
                        <p class="font-bold text-white text-sm">Pdt. Maria A. Litelnoni-Johannes</p>
                        <p class="text-[11px] text-slate-400">Pendeta Jemaat Pniel Oebobo</p>
                    </div>
                </div>
            </div>
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3 text-xs shadow-sm">
                <h4 class="font-bold text-purple-400 border-b border-slate-800 pb-1">Pendeta</h4>
                <div class="flex items-center gap-3">
                    <div class="w-14 h-14 bg-purple-950 border border-purple-800 rounded-full flex items-center justify-center overflow-hidden shadow-inner">
                        <img src="pdtselvy.png" alt="Pendeta" class="w-full h-full object-cover">
                    </div>
                    <div>
                        <p class="font-bold text-white text-sm">Pdt. Selviany A. Pollo-Milla, S.Si-Teol</p>
                        <p class="text-[11px] text-slate-400">Pendeta Jemaat Pniel Oebobo</p>
                    </div>
                </div>
            </div>
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3 text-xs shadow-sm">
                <h4 class="font-bold text-purple-400 border-b border-slate-800 pb-1">Pendeta</h4>
                <div class="flex items-center gap-3">
                    <div class="w-14 h-14 bg-purple-950 border border-purple-800 rounded-full flex items-center justify-center overflow-hidden shadow-inner">
                        <img src="pdtwempi.png" alt="Pendeta" class="w-full h-full object-cover">
                    </div>
                    <div>
                        <p class="font-bold text-white text-sm">Pdt. Wempi M. Rini, S.Th</p>
                        <p class="text-[11px] text-slate-400">Pendeta Jemaat Pniel Oebobo</p>
                    </div>
                </div>
            </div>
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2 text-xs shadow-sm">
                <h4 class="font-bold text-purple-400 border-b border-slate-800 pb-1">Jadwal & Jam Kebaktian Minggu</h4>
                <ul class="space-y-1.5 text-slate-300 text-[11px] pt-1">
                    <li class="flex justify-between"><span>Ibadah I (Pagi):</span> <strong class="text-white">06:00 WITA</strong></li>
                    <li class="flex justify-between"><span>Ibadah II (Utama):</span> <strong class="text-white">08:00 WITA</strong></li>
                    <li class="flex justify-between"><span>Ibadah Sore / Pemuda:</span> <strong class="text-white">17:00 WITA</strong></li>
                </ul>
            </div>
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-3 text-xs shadow-sm">
                <h4 class="font-bold text-purple-400 border-b border-slate-800 pb-1">Daftar Koordinator Lingkungan / Rayon</h4>
                <div class="space-y-2 text-[11px]">
                    <div><span class="text-slate-400 font-semibold block">Lingkungan 1 - 4</span><p class="text-slate-200">Pdt. Selviany A. Pollo-Milla, S.Si-Teol</p></div>
                    <div class="pt-1 border-t border-slate-800/60"><span class="text-slate-400 font-semibold block">Lingkungan 5 - 8</span><p class="text-slate-200">Pdt. Tentremingtyas Messakh, S.Si</p></div>
                    <div class="pt-1 border-t border-slate-800/60"><span class="text-slate-400 font-semibold block">Lingkungan 9 - 12</span><p class="text-slate-200">Pdt. Maria A. Litelnoni-Johannes</p></div>
                    <div class="pt-1 border-t border-slate-800/60"><span class="text-slate-400 font-semibold block">Lingkungan 13 - 16</span><p class="text-slate-200">Pdt. Wempi M. Rini, S.Th</p></div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Pusat Dokumen PDF.
 */
async function openDownloadCenter(isBack = false) {
    if (!isBack) pushNavState('openDownloadCenter');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Pusat Dokumen PDF";
    triggerPageTransition();

    main.innerHTML = `
        <div class="space-y-4">
            <div class="bg-purple-950/40 border border-purple-900/40 p-3 rounded-xl">
                <p class="text-xs text-purple-200">Lihat warta mingguan, lembar liturgi, dan dokumen penting gereja.</p>
            </div>
            <div class="text-center py-8 text-xs text-slate-400 animate-pulse">Memuat data dokumen terbaru...</div>
        </div>
    `;

    try {
        const res = await fetch(SCRIPT_URL, {
            method: "POST",
            body: JSON.stringify({ action: "getDaftarDokumen" })
        });
        const result = await res.json();
        let list = (result.status === "success") ? result.data : [];
        list.reverse();
        const cacheBuster = new Date().getTime();

        const wartaDok = list.find(d => (d.judul && d.judul.toLowerCase().includes("warta")) || (d.kategori && d.kategori.toLowerCase().includes("warta")));
        const liturgiDok = list.find(d => (d.judul && d.judul.toLowerCase().includes("liturgi")) || (d.kategori && d.kategori.toLowerCase().includes("liturgi")));
        const dokumenLainnya = list.filter(d => d !== wartaDok && d !== liturgiDok);

        let htmlContent = `
            <div class="space-y-4">
                <div class="bg-purple-950/40 border border-purple-900/40 p-3 rounded-xl">
                    <p class="text-xs text-purple-200">Lihat warta mingguan, lembar liturgi, dan dokumen penting gereja.</p>
                </div>
                <div class="space-y-3">
        `;

        if (wartaDok) {
            const dateStr = wartaDok.tanggal || wartaDok.timestamp;
            const tglText = dateStr ? new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Terbaru';
            const wartaUrl = wartaDok.url.includes('?') ? `${wartaDok.url}&v=${cacheBuster}` : `${wartaDok.url}?v=${cacheBuster}`;
            htmlContent += `
                <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center justify-between shadow-sm animate-card-hover">
                    <div class="space-y-1">
                        <span class="bg-purple-900/60 text-purple-300 text-[10px] px-2 py-0.5 rounded font-semibold">Warta Jemaat</span>
                        <h4 class="text-xs font-bold text-white">${wartaDok.judul || 'Warta Jemaat'}</h4>
                        <p class="text-[9px] text-slate-400">Diperbarui: ${tglText}</p>
                    </div>
                    <a href="${wartaUrl}" target="_blank" class="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-xl text-xs font-semibold shadow-md transition duration-500">Lihat / Unduh</a>
                </div>
            `;
        }

        if (liturgiDok) {
            const dateStr = liturgiDok.tanggal || liturgiDok.timestamp;
            const tglText = dateStr ? new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Terbaru';
            const liturgiUrl = liturgiDok.url.includes('?') ? `${liturgiDok.url}&v=${cacheBuster}` : `${liturgiDok.url}?v=${cacheBuster}`;
            htmlContent += `
                <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center justify-between shadow-sm animate-card-hover">
                    <div class="space-y-1">
                        <span class="bg-emerald-900/60 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-semibold">Lembar Liturgi</span>
                        <h4 class="text-xs font-bold text-white">${liturgiDok.judul || 'Lembar Liturgi'}</h4>
                        <p class="text-[9px] text-slate-400">Diperbarui: ${tglText}</p>
                    </div>
                    <a href="${liturgiUrl}" target="_blank" class="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl text-xs font-semibold shadow-md transition duration-500">Lihat / Unduh</a>
                </div>
            `;
        }

        dokumenLainnya.forEach(doc => {
            const dateStr = doc.tanggal || doc.timestamp;
            const tglText = dateStr ? new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Terbaru';
            const docUrl = doc.url.includes('?') ? `${doc.url}&v=${cacheBuster}` : `${doc.url}?v=${cacheBuster}`;
            htmlContent += `
                <div class="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl flex items-center justify-between shadow-sm animate-card-hover">
                    <div class="space-y-1">
                        <span class="bg-emerald-900/60 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-semibold">${doc.kategori || 'Dokumen'}</span>
                        <h5 class="text-xs font-bold text-white">${doc.judul || 'Tanpa Judul'}</h5>
                        <p class="text-[9px] text-slate-400">Diperbarui: ${tglText}</p>
                    </div>
                    <a href="${docUrl}" target="_blank" class="bg-slate-800 hover:bg-slate-700 text-purple-300 px-3 py-1.5 rounded-xl text-xs font-semibold transition duration-500">Unduh</a>
                </div>
            `;
        });

        htmlContent += `</div></div>`;
        main.innerHTML = htmlContent;
    } catch (err) {
        main.innerHTML = `<p class="text-xs text-rose-400 text-center py-10">Gagal memuat dokumen.</p>`;
    }
}

function previewImage(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.src = e.target.result;
        img.onload = function() {
            const MAX_WIDTH = 200, MAX_HEIGHT = 200;
            let width = img.width, height = img.height;
            if (width > height) {
                if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
            } else {
                if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
            }
            const canvas = document.createElement('canvas');
            canvas.width = width; canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);

            const imgPreview = document.getElementById('previewFoto');
            imgPreview.src = compressedBase64;
            imgPreview.classList.remove('hidden');
            imgPreview.nextElementSibling.classList.add('hidden');
            document.getElementById('fotoBase64').value = compressedBase64;
        };
    };
    reader.readAsDataURL(file);
}

function openExtendedProfileForm(isEditing = false, isBack = false) {
    if (!isBack) pushNavState('openExtendedProfileForm', [isEditing]);
    const main = document.querySelector("main");
    if (!main) return;
    const user = window.currentUser || {};
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = isEditing ? "Perbarui Data Diri" : "Lengkapi Data Diri";
    triggerPageTransition();

    main.innerHTML = `
        <div class="space-y-4">
            ${isEditing ? '<button onclick="switchTab(\'profil\')" class="text-xs text-purple-400 font-semibold mb-2">← Batal</button>' : ''}
            <form onsubmit="handleSaveExtendedProfile(event)" class="space-y-4">
                <div>
                    <label class="block text-xs font-semibold text-slate-400 mb-2">Foto Profil</label>
                    <div class="flex items-center gap-3">
                        <div class="w-14 h-14 bg-slate-800 rounded-full overflow-hidden flex items-center justify-center border border-slate-700 shadow-inner">
                            <img id="previewFoto" src="${user.foto_profil || ''}" class="w-full h-full object-cover ${user.foto_profil ? '' : 'hidden'}">
                            <span class="text-2xl text-slate-500 ${user.foto_profil ? 'hidden' : ''}">👤</span>
                        </div>
                        <input type="file" id="extFoto" accept="image/*" onchange="previewImage(event)" class="text-[10px] text-slate-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[10px] file:font-semibold file:bg-purple-900/50 file:text-purple-300">
                    </div>
                    <input type="hidden" id="fotoBase64" value="${user.foto_profil || ''}">
                </div>
                <div>
                    <label class="block text-xs font-semibold text-slate-400 mb-1">Jenis Kelamin</label>
                    <select id="extGender" class="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white outline-none">
                        <option value="-" ${user.jenis_kelamin === '-' ? 'selected' : ''}>Pilih</option>
                        <option value="Laki-laki" ${user.jenis_kelamin === 'Laki-laki' ? 'selected' : ''}>Laki-laki</option>
                        <option value="Perempuan" ${user.jenis_kelamin === 'Perempuan' ? 'selected' : ''}>Perempuan</option>
                    </select>
                </div>
                <div>
                    <label class="block text-xs font-semibold text-slate-400 mb-1">Alamat Domisili</label>
                    <textarea id="extAlamat" rows="2" required class="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white outline-none">${user.alamat || ''}</textarea>
                </div>
                <div>
                    <label class="block text-xs font-semibold text-slate-400 mb-1">Pekerjaan</label>
                    <input type="text" id="extPekerjaan" required value="${user.pekerjaan || ''}" class="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white outline-none">
                </div>
                <button type="submit" class="w-full bg-purple-600 text-white py-3 rounded-xl font-semibold text-sm shadow-md hover:bg-purple-700 transition duration-500">Simpan Data</button>
            </form>
        </div>
    `;
}

async function handleSaveExtendedProfile(e) {
    e.preventDefault();
    const btn = e.target.querySelector("button[type='submit']");
    btn.disabled = true;
    btn.innerText = "Menyiapkan Data...";

    const fotoData = document.getElementById("fotoBase64").value;
    let fotoUrlFinal = window.currentUser.foto_profil || "";

    if (fotoData && fotoData.startsWith("data:image")) {
        try {
            btn.innerText = "Mengunggah Foto...";
            const base64Murni = fotoData.split(',')[1];
            const imgbbApiKey = "1a837d888693ad38769e982062e82d88";
            const formData = new FormData();
            formData.append("image", base64Murni);

            const safeName = window.currentUser.nama_lengkap.replace(/\s+/g, '_');
            formData.append("name", "Profil_" + safeName);

            const uploadRes = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbApiKey}`, { method: "POST", body: formData });
            const uploadResult = await uploadRes.json();

            if (uploadResult.success) {
                fotoUrlFinal = uploadResult.data.url.replace("i.ibb.co/", "i.ibb.co.com/");
            } else {
                throw new Error("Gagal dari server gambar.");
            }
        } catch (err) {
            showToast("Gagal mengunggah foto profil.", "error");
            btn.disabled = false;
            btn.innerText = "Simpan Data";
            return;
        }
    } else if (fotoData) {
        fotoUrlFinal = fotoData;
    }

    btn.innerText = "Menyimpan Profil...";
    const updatedData = {
        action: "updateExtendedProfile",
        user_id: window.currentUser.id,
        jenis_kelamin: document.getElementById("extGender").value,
        alamat: document.getElementById("extAlamat").value,
        pekerjaan: document.getElementById("extPekerjaan").value,
        golongan_darah: "-",
        minat_pelayanan: "Umum",
        foto_profil: fotoUrlFinal
    };

    try {
        const response = await fetch(SCRIPT_URL, { method: "POST", body: JSON.stringify(updatedData) });
        const result = await response.json();
        if (result.status === "success") {
            window.currentUser.jenis_kelamin = updatedData.jenis_kelamin;
            window.currentUser.alamat = updatedData.alamat;
            window.currentUser.pekerjaan = updatedData.pekerjaan;
            window.currentUser.foto_profil = updatedData.foto_profil;
            localStorage.setItem("user_gereja", JSON.stringify(window.currentUser));
            showToast("Data diri berhasil disimpan!");
            setTimeout(() => switchTab('profil'), 800);
        } else {
            showToast(result.message, "error");
            btn.disabled = false; btn.innerText = "Simpan Data";
        }
    } catch (err) {
        showToast("Kesalahan koneksi server.", "error");
        btn.disabled = false; btn.innerText = "Simpan Data";
    }
}

function openFormPrayer(isBack = false) {
    if (!isBack) pushNavState('openFormPrayer');
    checkAuthBeforeAction(() => {
        const main = document.querySelector("main");
        if (!main) return;
        const headerEl = document.getElementById("headerTitle");
        if (headerEl) headerEl.innerText = "Kirim Kotak Doa";
        triggerPageTransition();
        main.innerHTML = `
            <div class="space-y-4">
                <form onsubmit="handleSendPrayer(event)" class="space-y-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-sm">
                    <div>
                        <label class="block text-xs font-semibold text-slate-400 mb-1">Kategori Doa</label>
                        <select id="prayerCategory" class="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white outline-none">
                            <option value="Doa Syukur">Doa Syukur</option>
                            <option value="Doa Pergumulan">Doa Pergumulan</option>
                            <option value="Doa Khusus">Doa Khusus</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-semibold text-slate-400 mb-1">Pokok Doa</label>
                        <textarea id="prayerContent" rows="4" required placeholder="Tuliskan pokok doa..." class="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white outline-none"></textarea>
                    </div>
                    <button type="submit" id="btnPrayerSubmit" class="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold text-sm shadow-md hover:bg-emerald-700 transition duration-500">Kirim Doa</button>
                </form>
            </div>
        `;
    });
}

async function handleSendPrayer(e) {
    e.preventDefault();
    const btn = document.getElementById("btnPrayerSubmit");
    btn.disabled = true; btn.innerText = "Mengirim...";
    const data = {
        action: "addPrayer",
        user_id: window.currentUser.id,
        nama_pengirim: window.currentUser.nama_lengkap,
        kategori_doa: document.getElementById("prayerCategory").value,
        isi_doa: document.getElementById("prayerContent").value,
        status_privasi: "Publik"
    };
    try {
        const response = await fetch(SCRIPT_URL, { method: "POST", body: JSON.stringify(data) });
        const result = await response.json();
        showToast(result.message);
        if (result.status === "success") openPrayerMenu();
    } catch (err) {
        showToast("Gagal mengirim doa.", "error");
        btn.disabled = false; btn.innerText = "Kirim Doa";
    }
}

function logout() {
    localStorage.removeItem("user_gereja");
    showToast("Anda telah keluar.");
    updateAuthNavText();
    setTimeout(() => switchTab('home'), 500);
}

async function openLibraryMenu(isBack = false) {
    if (!isBack) pushNavState('openLibraryMenu');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Pustaka Nyanyian & Alkitab";
    triggerPageTransition();
    main.innerHTML = `
        <div class="space-y-4">
            <div class="grid grid-cols-2 gap-3">
                <div onclick="openBibleSearch()" class="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-center cursor-pointer hover:border-purple-500 transition duration-500 shadow-sm animate-card-hover"><div class="text-2xl mb-1">✝️</div><h4 class="font-bold text-xs text-white">Alkitab</h4><p class="text-[10px] text-slate-400 mt-0.5">66 Kitab</p></div>
                <div onclick="openHymnsList()" class="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-center cursor-pointer hover:border-purple-500 transition duration-500 shadow-sm animate-card-hover"><div class="text-2xl mb-1">📖</div><h4 class="font-bold text-xs text-white">Kidung Jemaat</h4><p class="text-[10px] text-slate-400 mt-0.5">KJ Hymns</p></div>
                <div onclick="openPKJList()" class="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-center cursor-pointer hover:border-purple-500 transition duration-500 shadow-sm animate-card-hover"><div class="text-2xl mb-1">🎶</div><h4 class="font-bold text-xs text-white">Pelengkap KJ</h4><p class="text-[10px] text-slate-400 mt-0.5">PKJ Hymns</p></div>
                <div onclick="openNKBList()" class="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-center cursor-pointer hover:border-purple-500 transition duration-500 shadow-sm animate-card-hover"><div class="text-2xl mb-1">🎵</div><h4 class="font-bold text-xs text-white">Nyanyian Kidung Baru</h4><p class="text-[10px] text-slate-400 mt-0.5">NKB Hymns</p></div>
            </div>
        </div>
    `;
}

async function openHymnsList(isBack = false) {
    if (!isBack) pushNavState('openHymnsList');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Kidung Jemaat";
    triggerPageTransition();

    main.innerHTML = `
        <div class="flex flex-col h-[calc(100vh-140px)] relative">
            <div class="sticky top-0 bg-slate-950 pt-1 pb-3 z-30 border-b border-slate-800 space-y-3 shrink-0">
                 <input type="text" id="hymnSearchInput" oninput="filterHymns()" placeholder="Cari nomor atau judul lagu..." class="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-purple-500 shadow-md">
            </div>
            <div id="hymnsContainer" class="space-y-2 pt-3 pb-20 overflow-y-auto flex-1">
                <p class="text-xs text-slate-400 text-center py-6 animate-pulse">Memuat daftar kidung...</p>
            </div>
        </div>
    `;

    if (window.allHymns && window.allHymns.length > 0) {
        renderHymnsList(window.allHymns);
        return;
    }

    try {
        const response = await fetch(`${SCRIPT_URL}?action=getHymns`);
        const result = await response.json();
        window.allHymns = result.hymns || [];
        renderHymnsList(window.allHymns);
    } catch (err) {
        document.getElementById("hymnsContainer").innerHTML = `<p class="text-xs text-rose-400 text-center">Gagal memuat data kidung.</p>`;
    }
}

function renderHymnsList(hymns) {
    const container = document.getElementById("hymnsContainer");
    if (!container) return;
    if (hymns.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-400 text-center py-6">Lagu tidak ditemukan.</p>`;
        return;
    }
    container.innerHTML = hymns.map((h) => {
        const originalIndex = window.allHymns.findIndex(item => item.nomor === h.nomor);
        return `<div onclick="openHymnModal(${originalIndex})" class="bg-slate-900 border border-slate-800 hover:border-purple-500 p-3.5 rounded-xl cursor-pointer transition duration-500 shadow-sm"><div class="flex justify-between items-center mb-1"><span class="text-xs font-bold text-purple-400">KJ No. ${h.nomor}</span></div><h5 class="text-xs font-semibold text-white mb-1">${h.judul}</h5></div>`;
    }).join('');
}

function filterHymns() {
    const keyword = document.getElementById("hymnSearchInput").value.toLowerCase();
    const filtered = window.allHymns.filter(h => String(h.nomor).toLowerCase().includes(keyword) || h.judul.toLowerCase().includes(keyword));
    renderHymnsList(filtered);
}

function openHymnModal(index, isBack = false) {
    if (!isBack) pushNavState('openHymnModal', [index]);
    const h = window.allHymns[index];
    if (!h) return;
    document.getElementById("modalHymnNo").innerText = `KJ No. ${h.nomor}`;
    document.getElementById("modalHymnTitle").innerText = h.judul;
    document.getElementById("modalHymnContent").innerText = h.lirik;
    document.getElementById("hymnModal").classList.remove("hidden");
}

function closeHymnModal(fromPopState = false) {
    document.getElementById("hymnModal").classList.add("hidden");
    if (fromPopState !== true) history.back();
}

async function openPKJList(isBack = false) {
    if (!isBack) pushNavState('openPKJList');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Pelengkap Kidung Jemaat (PKJ)";
    triggerPageTransition();

    main.innerHTML = `
        <div class="flex flex-col h-[calc(100vh-140px)] relative">
            <div class="sticky top-0 bg-slate-950 pt-1 pb-3 z-30 border-b border-slate-800 space-y-3 shrink-0">
                 <input type="text" id="pkjSearchInput" oninput="filterPKJ()" placeholder="Cari nomor atau judul lagu PKJ..." class="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-purple-500 shadow-md">
            </div>
            <div id="pkjContainer" class="space-y-2 pt-3 pb-20 overflow-y-auto flex-1">
                <p class="text-xs text-slate-400 text-center py-6 animate-pulse">Memuat daftar PKJ...</p>
            </div>
        </div>
    `;

    if (window.allPKJ && window.allPKJ.length > 0) {
        renderPKJList(window.allPKJ);
        return;
    }

    try {
        const response = await fetch(`${SCRIPT_URL}?action=getPKJ`);
        const result = await response.json();
        window.allPKJ = result.pkj || [];
        renderPKJList(window.allPKJ);
    } catch (err) {
        document.getElementById("pkjContainer").innerHTML = `<p class="text-xs text-rose-400 text-center">Gagal memuat data PKJ.</p>`;
    }
}

function renderPKJList(pkjList) {
    const container = document.getElementById("pkjContainer");
    if (!container) return;
    if (pkjList.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-400 text-center py-6">Lagu PKJ tidak ditemukan.</p>`;
        return;
    }
    container.innerHTML = pkjList.map((p) => {
        const originalIndex = window.allPKJ.findIndex(item => item.nomor === p.nomor);
        return `<div onclick="openPKJModal(${originalIndex})" class="bg-slate-900 border border-slate-800 hover:border-purple-500 p-3.5 rounded-xl cursor-pointer transition duration-500 shadow-sm"><div class="flex justify-between items-center mb-1"><span class="text-xs font-bold text-purple-400">PKJ No. ${p.nomor}</span></div><h5 class="text-xs font-semibold text-white mb-1">${p.judul}</h5></div>`;
    }).join('');
}

function filterPKJ() {
    const keyword = document.getElementById("pkjSearchInput").value.toLowerCase();
    const filtered = window.allPKJ.filter(p => String(p.nomor).toLowerCase().includes(keyword) || p.judul.toLowerCase().includes(keyword));
    renderPKJList(filtered);
}

function openPKJModal(index, isBack = false) {
    if (!isBack) pushNavState('openPKJModal', [index]);
    const p = window.allPKJ[index];
    if (!p) return;
    document.getElementById("modalHymnNo").innerText = `PKJ No. ${p.nomor}`;
    document.getElementById("modalHymnTitle").innerText = p.judul;
    document.getElementById("modalHymnContent").innerText = p.lirik;
    document.getElementById("hymnModal").classList.remove("hidden");
}

async function openNKBList(isBack = false) {
    if (!isBack) pushNavState('openNKBList');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Nyanyian Kidung Baru (NKB)";
    triggerPageTransition();

    main.innerHTML = `
        <div class="flex flex-col h-[calc(100vh-140px)] relative">
            <div class="sticky top-0 bg-slate-950 pt-1 pb-3 z-30 border-b border-slate-800 space-y-3 shrink-0">
                 <input type="text" id="nkbSearchInput" oninput="filterNKB()" placeholder="Cari nomor atau judul lagu NKB..." class="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-purple-500 shadow-md">
            </div>
            <div id="nkbContainer" class="space-y-2 pt-3 pb-20 overflow-y-auto flex-1">
                <p class="text-xs text-slate-400 text-center py-6 animate-pulse">Memuat daftar NKB...</p>
            </div>
        </div>
    `;

    if (window.allNKB && window.allNKB.length > 0) {
        renderNKBList(window.allNKB);
        return;
    }

    try {
        const response = await fetch(`${SCRIPT_URL}?action=getNKB`);
        const result = await response.json();
        window.allNKB = result.nkb || [];
        renderNKBList(window.allNKB);
    } catch (err) {
        document.getElementById("nkbContainer").innerHTML = `<p class="text-xs text-rose-400 text-center">Gagal memuat data NKB.</p>`;
    }
}

function renderNKBList(nkbList) {
    const container = document.getElementById("nkbContainer");
    if (!container) return;
    if (nkbList.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-400 text-center py-6">Lagu NKB tidak ditemukan.</p>`;
        return;
    }
    container.innerHTML = nkbList.map((n) => {
        const originalIndex = window.allNKB.findIndex(item => item.nomor === n.nomor);
        return `<div onclick="openNKBModal(${originalIndex})" class="bg-slate-900 border border-slate-800 hover:border-purple-500 p-3.5 rounded-xl cursor-pointer transition duration-500 shadow-sm"><div class="flex justify-between items-center mb-1"><span class="text-xs font-bold text-purple-400">NKB No. ${n.nomor}</span></div><h5 class="text-xs font-semibold text-white mb-1">${n.judul}</h5></div>`;
    }).join('');
}

function filterNKB() {
    const keyword = document.getElementById("nkbSearchInput").value.toLowerCase();
    const filtered = window.allNKB.filter(n => String(n.nomor).toLowerCase().includes(keyword) || n.judul.toLowerCase().includes(keyword));
    renderNKBList(filtered);
}

function openNKBModal(index, isBack = false) {
    if (!isBack) pushNavState('openNKBModal', [index]);
    const n = window.allNKB[index];
    if (!n) return;
    document.getElementById("modalHymnNo").innerText = `NKB No. ${n.nomor}`;
    document.getElementById("modalHymnTitle").innerText = n.judul;
    document.getElementById("modalHymnContent").innerText = n.lirik;
    document.getElementById("hymnModal").classList.remove("hidden");
}

async function openEventsList(isBack = false) {
    if (!isBack) pushNavState('openEventsList');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Agenda & Kegiatan";
    triggerPageTransition();
    main.innerHTML = `<div class="space-y-4"><div id="eventsContainer" class="space-y-3"><p class="text-xs text-slate-400 text-center py-6 animate-pulse">Memuat agenda kegiatan...</p></div></div>`;
    try {
        const response = await fetch(`${SCRIPT_URL}?action=getEvents`);
        const result = await response.json();
        const container = document.getElementById("eventsContainer");
        const events = result.events || [];
        if (events.length === 0) {
            container.innerHTML = `<p class="text-xs text-slate-400 text-center py-6">Belum ada agenda kegiatan.</p>`;
            return;
        }
        container.innerHTML = events.map(ev => {
            const formattedDate = ev.tanggal ? new Date(ev.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';
            return `<div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2"><h4 class="text-xs font-bold text-white">${ev.nama_kegiatan}</h4><p class="text-[11px] text-slate-400">📅 ${formattedDate} ${ev.waktu ? '&bull; ⏰ ' + ev.waktu : ''} &bull; 📍 ${ev.lokasi || 'Gereja'}</p></div>`;
        }).join('');
    } catch (err) {
        document.getElementById("eventsContainer").innerHTML = `<p class="text-xs text-rose-400 text-center">Gagal memuat kegiatan.</p>`;
    }
}

function openChatRoom(isBack = false) {
    if (!isBack) pushNavState('openChatRoom');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Ruang Persekutuan";
    triggerPageTransition();
    main.innerHTML = `
        <div class="space-y-4">
            <div class="bg-slate-900 border border-slate-800 p-2 rounded-2xl flex flex-col items-center justify-center min-h-[500px]">
                <span style="display: none;" class="minnit-chat-sembed" data-chatname="https://organizations.minnit.chat/880184913737266/c/Main?embed" data-style="width:100%; height:500px;" data-version="1.55">Chat</span>
            </div>
        </div>
    `;
    if (!document.getElementById("minnitScript")) {
        const script = document.createElement("script");
        script.id = "minnitScript";
        script.src = "https://minnit.chat/js/embed.js?c=1772345192";
        script.defer = true;
        document.body.appendChild(script);
    }
}

async function openBirthdayList(isBack = false) {
    if (!isBack) pushNavState('openBirthdayList');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Ulang Tahun Hari Ini";
    triggerPageTransition();
    main.innerHTML = `<div class="space-y-4"><div id="birthdayContainer" class="space-y-3"><p class="text-xs text-slate-400 text-center py-6 animate-pulse">Memuat data ulang tahun...</p></div></div>`;
    try {
        const response = await fetch(`${SCRIPT_URL}?action=getBirthdayUsers`);
        const result = await response.json();
        const container = document.getElementById("birthdayContainer");
        const list = result.birthdays || [];
        if (list.length === 0) {
            container.innerHTML = `<p class="text-xs text-slate-400 text-center py-6">Tidak ada jemaat yang berulang tahun hari ini.</p>`;
            return;
        }
        container.innerHTML = list.map(b => `
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center justify-between shadow-sm">
                <div><h4 class="text-xs font-bold text-white">${b.nama_lengkap}</h4><p class="text-[11px] text-slate-400">Lingkungan ${b.lingkungan} &bull; Rayon ${b.rayon}</p></div>
                <a href="https://api.whatsapp.com/send?phone=${b.no_whatsapp}&text=Syalom%20${encodeURIComponent(b.nama_lengkap)},%20Selamat%20Ulang%20Tahun!" target="_blank" class="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl text-xs font-semibold shadow-md transition duration-500">💬 Ucapan</a>
            </div>
        `).join('');
    } catch (err) {
        document.getElementById("birthdayContainer").innerHTML = `<p class="text-xs text-rose-400 text-center">Gagal memuat data ulang tahun.</p>`;
    }
}

function openPrayerMenu(isBack = false) {
    if (!isBack) pushNavState('openPrayerMenu');
    const savedUser = localStorage.getItem("user_gereja");
    if (!savedUser) { renderAuthPageForAction(openPrayerMenu); return; }
    window.currentUser = JSON.parse(savedUser);
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Dukungan Doa Jemaat";
    triggerPageTransition();
    main.innerHTML = `
        <div class="space-y-4">
            <div onclick="openFormPrayer()" class="bg-gradient-to-r from-emerald-900/60 to-slate-900 border border-emerald-500/40 p-4 rounded-2xl flex items-center justify-between shadow-md cursor-pointer">
                <div><h4 class="text-xs font-bold text-white">✍️ Kirim Pokok Doa</h4><p class="text-[10px] text-slate-300 mt-0.5">Bagikan doa syukur atau pergumulan Anda.</p></div>
                <span class="bg-emerald-600 text-white px-3 py-2 rounded-xl text-xs font-semibold">Kirim ➕</span>
            </div>
            <div id="publicPrayerContainer" class="space-y-3"><p class="text-xs text-slate-400 text-center py-6 animate-pulse">Memuat dinding doa...</p></div>
        </div>
    `;
    loadPublicPrayerListContent(window.currentUser);
}

async function loadPublicPrayerListContent() {
    try {
        const response = await fetch(`${SCRIPT_URL}?action=getPrayers`);
        const result = await response.json();
        const container = document.getElementById("publicPrayerContainer");
        if (!container) return;
        const prayers = result.prayers || [];
        if (prayers.length === 0) {
            container.innerHTML = `<p class="text-xs text-slate-400 text-center py-6">Belum ada pokok doa publik.</p>`;
            return;
        }
        container.innerHTML = prayers.map(p => `
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-2 shadow-sm">
                <span class="bg-purple-900/60 text-purple-300 text-[10px] px-2 py-0.5 rounded-md font-semibold">${p.kategori_doa}</span>
                <p class="text-xs text-slate-200 italic mt-1">"${p.isi_doa}"</p>
                <p class="text-[10px] text-slate-400">Oleh: ${p.nama_pengirim}</p>
            </div>
        `).join('');
    } catch (err) {
        const container = document.getElementById("publicPrayerContainer");
        if (container) container.innerHTML = `<p class="text-xs text-rose-400 text-center">Gagal memuat dinding doa.</p>`;
    }
}

async function openDonationList(isBack = false) {
    if (!isBack) pushNavState('openDonationList');
    const savedUser = localStorage.getItem("user_gereja");
    if (!savedUser) { renderAuthPageForAction(openDonationList); return; }
    window.currentUser = JSON.parse(savedUser);
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Persembahan / Donasi";
    triggerPageTransition();
    main.innerHTML = `
        <div class="space-y-4">
            <button onclick="openFormDonation()" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-xs font-semibold shadow-md transition duration-500">➕ Konfirmasi Donasi Baru</button>
            <div id="donationContainer" class="space-y-3"><p class="text-xs text-slate-400 text-center py-6 animate-pulse">Memuat data donasi...</p></div>
        </div>
    `;
    try {
        const response = await fetch(`${SCRIPT_URL}?action=getDonations`);
        const result = await response.json();
        const container = document.getElementById("donationContainer");
        const list = result.donations || [];
        if (list.length === 0) {
            container.innerHTML = `<p class="text-xs text-slate-400 text-center py-6">Belum ada riwayat donasi.</p>`;
            return;
        }
        container.innerHTML = list.map(d => `
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
                <div class="flex items-center justify-between mb-2">
                    <div><h4 class="text-xs font-bold text-white">${d.nama_donatur}</h4><p class="text-[11px] text-slate-400">${d.keterangan}</p></div>
                    <span class="text-xs font-bold text-emerald-400">Rp ${Number(d.nominal).toLocaleString('id-ID')}</span>
                </div>
            </div>
        `).join('');
    } catch (err) {
        document.getElementById("donationContainer").innerHTML = `<p class="text-xs text-rose-400 text-center">Gagal memuat donasi.</p>`;
    }
}

function openFormDonation(isBack = false) {
    if (!isBack) pushNavState('openFormDonation');
    const main = document.querySelector("main");
    if (!main) return;
    const headerEl = document.getElementById("headerTitle");
    if (headerEl) headerEl.innerText = "Form Kirim Donasi";
    triggerPageTransition();
    main.innerHTML = `
        <div class="space-y-4">
            <form onsubmit="handleSendDonation(event)" class="space-y-3">
                <div><label class="block text-xs font-semibold text-slate-400 mb-1">Peruntukan</label><input type="text" id="donKet" required placeholder="Cth: Pembangunan Gedung" class="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white outline-none"></div>
                <div><label class="block text-xs font-semibold text-slate-400 mb-1">Nominal (Rp)</label><input type="number" id="donNominal" required placeholder="Cth: 100000" class="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white outline-none"></div>
                <button type="submit" class="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-semibold text-sm shadow-md transition duration-500">Kirim Konfirmasi</button>
            </form>
        </div>
    `;
}

async function handleSendDonation(e) {
    e.preventDefault();
    const btn = e.target.querySelector("button[type='submit']");
    btn.disabled = true; btn.innerText = "Memproses...";
    const user = window.currentUser;
    const data = {
        action: "addDonation",
        user_id: user.id,
        nama_donatur: user.nama_lengkap,
        jenis_donasi: "Transfer",
        keterangan: document.getElementById("donKet").value,
        nominal: document.getElementById("donNominal").value,
        tanggal: new Date()
    };
    try {
        const response = await fetch(SCRIPT_URL, { method: "POST", body: JSON.stringify(data) });
        const result = await response.json();
        showToast(result.message);
        if (result.status === "success") openDonationList();
        else { btn.disabled = false; btn.innerText = "Kirim Konfirmasi"; }
    } catch (err) {
        showToast("Gagal mengirim donasi.", "error");
        btn.disabled = false; btn.innerText = "Kirim Konfirmasi";
    }
}

function toggleSeniorMode(isInitialLoad = false) {
    const isSenior = isInitialLoad
        ? localStorage.getItem('gmit_senior_mode') === 'true'
        : localStorage.getItem('gmit_senior_mode') !== 'true';

    if (!isInitialLoad) localStorage.setItem('gmit_senior_mode', isSenior.toString());

    if (isSenior) {
        document.body.classList.add('senior-mode');
        if (!isInitialLoad) showToast("Mode Lansia (Teks Besar) Diaktifkan");
    } else {
        document.body.classList.remove('senior-mode');
        if (!isInitialLoad) showToast("Mode Normal Diaktifkan");
    }
}

function updateAuthNavText() {
    const navText = document.getElementById("accountNavText");
    if (!navText) return;
    navText.innerText = localStorage.getItem("user_gereja") ? "Akun" : "Login";
}

function redirectToRolePanel() {
    const sessionData = sessionStorage.getItem("user_gereja") || localStorage.getItem("user_gereja");
    if (!sessionData) {
        alert("Sesi tidak ditemukan. Silakan login terlebih dahulu.");
        return;
    }

    try {
        const userData = JSON.parse(sessionData);
        const role = (userData.adminRole || userData.role || userData.status_pelayanan || "").toLowerCase().trim();

        if (role.includes("super") || role.includes("admin") || role.includes("sekret") || role.includes("sekert") || role.includes("pendeta") || role.includes("multi") || role.includes("media")) {
            window.location.href = "sekretariat.html";
        } else if (role.includes("petugas") || role.includes("sensus")) {
            window.location.href = "sensus.html";
        } else if (role.includes("duty") || role.includes("roster")) {
            window.location.href = "roster.html";
        } else {
            alert("Akun Anda tidak memiliki akses ke panel khusus.");
        }
    } catch (e) {
        alert("Data sesi rusak. Silakan muat ulang aplikasi.");
    }
}

function runStartupSequence() {
    switchTab('home', true, true);

    const proceedToPushNotif = () => {
        setTimeout(() => {
            checkPushNotification();
        }, 500);
    };

    const proceedToUpdateCheck = () => {
        if (window.pendingNewWorker) {
            munculkanPopupUpdate(proceedToPushNotif);
        } else {
            proceedToPushNotif();
        }
    };

    setTimeout(() => {
        startGuidedWalkthrough(() => {
            proceedToUpdateCheck();
        });
    }, 1000);
}

document.addEventListener("DOMContentLoaded", () => {
    const manualMode = sessionStorage.getItem("gmit_manual_view_mode");
    if (manualMode !== "app" && localStorage.getItem('gmit_lite_mode') === 'true') {
        window.location.replace('jpoLITE.html');
        return;
    }

    const savedTheme = getSavedUiTheme();
    setTheme(savedTheme, true);

    const themeDropdown = document.getElementById('themeSelector');
    if (themeDropdown) themeDropdown.value = savedTheme;

    toggleSeniorMode(true);

    const savedTransition = localStorage.getItem('gmit_transition_style') || 'fade';
    setTransitionStyle(savedTransition, true);

    if (typeof toggleLiteMode === 'function') {
        toggleLiteMode(true);
    }

    updateAuthNavText();
    updateNetworkStatus();
    runStartupSequence();

    const floatBackBtn = document.getElementById('floatingBackBtn');
    if (floatBackBtn) {
        let isBackDrag = false;
        let isBackMoved = false;
        let startXBack, startYBack;
        let initialLeftBack, initialTopBack;

        const startDragBack = (e) => {
            isBackDrag = true;
            isBackMoved = false;
            floatBackBtn.style.transition = 'none';

            const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
            const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;

            startXBack = clientX;
            startYBack = clientY;
            initialLeftBack = floatBackBtn.offsetLeft;
            initialTopBack = floatBackBtn.offsetTop;
        };

        const moveDragBack = (e) => {
            if (!isBackDrag) return;
            const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
            const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
            const dx = clientX - startXBack;
            const dy = clientY - startYBack;

            if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
                isBackMoved = true;
                if (e.cancelable) e.preventDefault();
                let newLeft = initialLeftBack + dx;
                let newTop = initialTopBack + dy;
                newLeft = Math.max(0, Math.min(newLeft, window.innerWidth - floatBackBtn.offsetWidth));
                newTop = Math.max(0, Math.min(newTop, window.innerHeight - floatBackBtn.offsetHeight));
                floatBackBtn.style.left = newLeft + 'px';
                floatBackBtn.style.top = newTop + 'px';
                floatBackBtn.style.bottom = 'auto';
                floatBackBtn.style.right = 'auto';
            }
        };

        const endDragBack = () => {
            if (!isBackDrag) return;
            isBackDrag = false;
            floatBackBtn.style.transition = 'opacity 0.3s ease';
        };

        document.addEventListener('mousemove', moveDragBack, { passive: false });
        document.addEventListener('touchmove', moveDragBack, { passive: false });
        document.addEventListener('mouseup', endDragBack);
        document.addEventListener('touchend', endDragBack);

        floatBackBtn.addEventListener('mousedown', startDragBack);
        floatBackBtn.addEventListener('touchstart', (e) => { e.stopPropagation(); startDragBack(e); }, { passive: false });
        floatBackBtn.addEventListener('touchend', (e) => {
            e.stopPropagation();
            if (!isBackMoved) { if (e.cancelable) e.preventDefault(); goBackOrHome(e); }
        });
        floatBackBtn.addEventListener('click', (e) => {
            e.stopPropagation(); e.preventDefault();
            if (!isBackMoved) goBackOrHome(e);
        });
    }

    const ball = document.getElementById('assistiveBall');
    if (!ball) return;

    let timer, tapTimer, idleTimer;
    let isDrag = false;
    let startX, startY;
    let clickCount = 0;
    let isTouching = false;

    ball.style.top = (window.innerHeight / 2) + 'px';
    ball.style.left = (window.innerWidth - 70) + 'px';
    resetIdle();
    snapToEdge();

    ball.addEventListener('mousedown', onStart);
    ball.addEventListener('touchstart', onStart, { passive: false });
    document.addEventListener('mousemove', onMove, { passive: false });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchend', onEnd);

    function handleSingleTap() {
        if (typeof toggleSidebar === 'function') toggleSidebar(true);
    }

    function handleDoubleTap() {
        const currentTheme = getSavedUiTheme();
        if (currentTheme === 'light') {
            setTheme('slate');
            showToast("Mode Gelap Aktif 🌙");
        } else {
            setTheme('light');
            showToast("Mode Terang Aktif ☀️");
        }
    }

    function handleLongPress() {
        if (navigator.vibrate) navigator.vibrate(50);
        if (typeof bukaPopupKTJ === 'function') bukaPopupKTJ();
        else showToast("Sistem KTJ belum siap.", "error");
    }

    function onStart(e) {
        if (e.type === 'touchstart') isTouching = true;
        if (e.type === 'mousedown' && isTouching) return;
        if (e.target !== ball && !ball.contains(e.target)) return;
        ball.style.transition = 'none';
        isDrag = false;
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        startX = clientX - ball.offsetLeft;
        startY = clientY - ball.offsetTop;
        timer = setTimeout(() => { if (!isDrag) { isDrag = true; handleLongPress(); } }, 600);
        resetIdle();
    }

    function onMove(e) {
        if (e.type === 'mousemove' && isTouching) return;
        if (startX === undefined) return;
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        if (Math.abs(clientX - (startX + ball.offsetLeft)) > 10 || Math.abs(clientY - (startY + ball.offsetTop)) > 10) {
            isDrag = true;
            clearTimeout(timer);
        }
        if (isDrag) {
            if (e.cancelable) e.preventDefault();
            const newX = Math.max(0, Math.min(clientX - startX, window.innerWidth - ball.offsetWidth));
            const newY = Math.max(0, Math.min(clientY - startY, window.innerHeight - ball.offsetHeight));
            ball.style.left = newX + 'px';
            ball.style.top = newY + 'px';
        }
    }

    function onEnd(e) {
        if (e.type === 'mouseup' && isTouching) return;
        clearTimeout(timer);
        if (startX === undefined) return;
        if (!isDrag) {
            clickCount++;
            if (clickCount === 1) {
                tapTimer = setTimeout(() => { handleSingleTap(); clickCount = 0; }, 300);
            } else if (clickCount === 2) {
                clearTimeout(tapTimer);
                handleDoubleTap();
                clickCount = 0;
            }
        } else {
            snapToEdge();
        }
        startX = undefined;
        isDrag = false;
        if (e.type === 'touchend') setTimeout(() => { isTouching = false; }, 400);
    }

    function snapToEdge() {
        const ballRect = ball.getBoundingClientRect();
        const screenWidth = window.innerWidth;
        ball.style.transition = 'left 0.3s ease-out, top 0.3s ease-out';
        if (ballRect.left + (ballRect.width / 2) < screenWidth / 2) ball.style.left = '10px';
        else ball.style.left = (screenWidth - ballRect.width - 10) + 'px';
        resetIdle();
    }

    function resetIdle() {
        ball.style.opacity = '1';
        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => { ball.style.opacity = '0.4'; }, 3000);
    }
});

function goBackOrHome() {
    const headerEl = document.getElementById("headerTitle");
    const activeHeader = headerEl ? headerEl.innerText : "";
    if (activeHeader.includes("PNIEL Oebobo")) {
        Swal.fire({
            title: 'Tutup Aplikasi?',
            text: "Apakah Anda yakin ingin keluar dari JPO Digital?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e11d48',
            cancelButtonColor: '#334155',
            confirmButtonText: 'Ya, Keluar',
            cancelButtonText: 'Batal',
            reverseButtons: true
        }).then((result) => {
            if (result.isConfirmed) window.close();
        });
    } else {
        if (history.state && history.state.func) history.back();
        else switchTab('home', true);
    }
}

function bukaPopupKTJ(isBack = false) {
    if (!isBack) pushNavState('bukaPopupKTJ');
    const user = window.currentUser || JSON.parse(localStorage.getItem("user_gereja"));
    if (!user) return showToast("Sesi jemaat tidak ditemukan. Silakan login.", "error");

    const modal = document.getElementById("ktjModal");
    if (!modal) return;
    modal.classList.remove("hidden");
    document.getElementById("idCardNama").innerText = user.nama_lengkap || "-";
    document.getElementById("idCardGender").innerText = user.jenis_kelamin || "-";
    document.getElementById("idCardLingRayon").innerText = `: Ling. ${user.lingkungan || '-'} / Rayon ${user.rayon || '-'}`;
    document.getElementById("idCardAlamat").innerText = `: ${user.alamat || '-'}`;

    const fotoImg = document.getElementById("idCardFoto");
    const placeholder = document.getElementById("idCardFotoPlaceholder");
    const labelFoto = document.getElementById("idCardLabelFoto");
    const fotoUrlDatabase = user.foto_profil || user.foto || user.url_foto;

    if (fotoUrlDatabase && fotoUrlDatabase.trim() !== "") {
        const safeUrl = `https://wsrv.nl/?url=${encodeURIComponent(fotoUrlDatabase)}&w=200&fit=cover`;
        fotoImg.crossOrigin = "anonymous";
        fotoImg.src = safeUrl;
        fotoImg.classList.remove("hidden");
        if (placeholder) placeholder.classList.add("hidden");
        if (labelFoto) labelFoto.classList.add("hidden");
    } else {
        fotoImg.src = "";
        fotoImg.classList.add("hidden");
        if (placeholder) placeholder.classList.remove("hidden");
        if (labelFoto) labelFoto.classList.remove("hidden");
    }

    const qrImg = document.getElementById("idCardQR");
    if (qrImg) {
        qrImg.crossOrigin = "anonymous";
        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(user.id)}&margin=0`;
    }
}

function tutupKTJ(fromPopState = false) {
    const modal = document.getElementById("ktjModal");
    if (modal) modal.classList.add("hidden");
    if (fromPopState !== true) history.back();
}

function unduhKTJ() {
    showToast("Memproses gambar, mohon tunggu sebentar...");
    const cardElement = document.getElementById("idCardTemplate");
    if (typeof html2canvas === 'function' && cardElement) {
        html2canvas(cardElement, { scale: 3, useCORS: true, allowTaint: true, backgroundColor: "#ffffff" }).then(canvas => {
            try {
                const dataUrl = canvas.toDataURL("image/png");
                const link = document.createElement('a');
                const namaUser = window.currentUser ? window.currentUser.nama_lengkap.replace(/\s+/g, '_') : 'Jemaat';
                link.download = `KTJ_${namaUser}.png`;
                link.href = dataUrl;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                showToast("KTJ berhasil diunduh ke perangkat Anda!");
            } catch (error) {
                alert("Gagal mengunduh: Browser memblokir gambar karena alasan keamanan (CORS).");
            }
        }).catch(err => alert("Terjadi kesalahan saat mencetak gambar: " + err));
    } else {
        alert("Sistem pencetak belum termuat. Silakan muat ulang (refresh) aplikasi.");
    }
}

function getDistanceFromLatLonInM(lat1, lon1, lat2, lon2) {
    const R = 6371e3;
    const p1 = lat1 * Math.PI / 180;
    const p2 = lat2 * Math.PI / 180;
    const dp = (lat2 - lat1) * Math.PI / 180;
    const dl = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function cekAbsensiMinggu() {
    const user = window.currentUser || JSON.parse(localStorage.getItem("user_gereja"));
    if (!user) return;
    const now = new Date();
    if (now.getDay() !== 0) return;
    const jam = now.getHours();
    let ibadahAktif = "";
    if (jam >= 6 && jam < 8) ibadahAktif = "Ibadah Pagi (06:00 WITA)";
    else if (jam >= 8 && jam < 11) ibadahAktif = "Ibadah Utama (08:00 WITA)";
    else if (jam >= 15 && jam < 19) ibadahAktif = "Ibadah Pemuda / Sore (17:00 WITA)";
    else return;

    const tanggalHariIni = now.toLocaleDateString('id-ID');
    if (localStorage.getItem("absen_minggu_terakhir") === tanggalHariIni) return;

    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition((position) => {
            const distance = getDistanceFromLatLonInM(position.coords.latitude, position.coords.longitude, CHURCH_LAT, CHURCH_LON);
            munculkanToastAbsen(ibadahAktif, user, distance <= 100 ? "Offline (Di Gereja)" : "Online (Di Rumah)");
        }, () => {
            munculkanToastAbsen(ibadahAktif, user, "Online (GPS Ditolak/Mati)");
        });
    } else {
        munculkanToastAbsen(ibadahAktif, user, "Online (Perangkat Lawas)");
    }
}

function munculkanToastAbsen(ibadah, user, tipeKehadiran) {
    const existing = document.getElementById("realtimeToastBanner");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.id = "realtimeToastBanner";
    toast.className = "fixed bottom-20 left-0 right-0 mx-auto w-[92%] max-w-[340px] bg-slate-900 text-white px-4 py-3 rounded-xl shadow-[0_10px_30px_rgba(16,185,129,0.3)] border border-emerald-500 z-[9999] text-xs flex items-center gap-3 animate-bounce cursor-pointer";
    const ikon = tipeKehadiran.includes("Offline") ? "📍" : "📺";

    toast.innerHTML = `
        <span class="text-2xl drop-shadow-md mt-1">${ikon}</span>
        <div class="flex-1 pointer-events-none">
            <p class="font-bold text-emerald-400">Syalom, Absen Yuk!</p>
            <p class="text-[10px] text-slate-200 mt-0.5 leading-snug">Kehadiran <b>${ibadah}</b> tercatat via <b>${tipeKehadiran}</b>. Klik untuk konfirmasi.</p>
            <p class="text-[9px] text-emerald-400/70 italic mt-1 leading-tight border-t border-emerald-500/30 pt-1">*Mohon aktifkan dan izinkan akses Lokasi (GPS) pada browser HP Anda agar sistem dapat mendeteksi kehadiran di gereja.</p>
        </div>
    `;
    toast.onclick = () => kirimDataAbsen(ibadah, user, tipeKehadiran, toast);
    document.body.appendChild(toast);
}

async function kirimDataAbsen(ibadah, user, tipeKehadiran, toastEl) {
    toastEl.onclick = null;
    toastEl.classList.remove("animate-bounce");
    toastEl.innerHTML = `<p class="text-xs text-center w-full py-2 text-slate-300 font-semibold animate-pulse">Memproses kehadiran...</p>`;

    try {
        const response = await fetch(SCRIPT_URL, {
            method: "POST",
            redirect: "follow",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
                action: "absenMinggu",
                user_id: user.id,
                nama_lengkap: user.nama_lengkap,
                lingkungan: user.lingkungan || "-",
                ibadah: ibadah,
                tipe_kehadiran: tipeKehadiran
            })
        });
        const res = await response.json();
        if (res.status === "success") {
            localStorage.setItem("absen_minggu_terakhir", new Date().toLocaleDateString('id-ID'));
            toastEl.innerHTML = `<p class="text-xs text-center w-full py-2 font-bold text-emerald-400">✅ Kehadiran Berhasil Tercatat!</p>`;
            setTimeout(() => toastEl.remove(), 4000);
        } else {
            toastEl.remove();
            showToast("Gagal absen: " + res.message, "error");
        }
    } catch (err) {
        toastEl.remove();
        showToast("Kesalahan koneksi saat mengirim absen.", "error");
    }
}

async function prosesGantiFotoCepat(event) {
    const file = event.target.files[0];
    if (!file) return;

    showToast("Memproses gambar...");
    const reader = new FileReader();

    reader.onload = function(e) {
        const img = new Image();
        img.src = e.target.result;
        img.onload = async function() {
            const MAX_WIDTH = 200, MAX_HEIGHT = 200;
            let width = img.width, height = img.height;
            if (width > height) {
                if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
            } else {
                if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
            }
            const canvas = document.createElement('canvas');
            canvas.width = width; canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            const base64Murni = canvas.toDataURL('image/jpeg', 0.7).split(',')[1];

            try {
                showToast("Mengunggah foto ke server...");
                const imgbbApiKey = "1a837d888693ad38769e982062e82d88";
                const formData = new FormData();
                formData.append("image", base64Murni);
                const safeName = window.currentUser.nama_lengkap.replace(/\s+/g, '_');
                formData.append("name", "Profil_" + safeName);

                const uploadRes = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbApiKey}`, { method: "POST", body: formData });
                const uploadResult = await uploadRes.json();

                if (uploadResult.success) {
                    const fotoUrlFinal = uploadResult.data.url.replace("i.ibb.co/", "i.ibb.co.com/");
                    showToast("Menyimpan ke database...");

                    const user = window.currentUser;
                    const updatedData = {
                        action: "updateExtendedProfile",
                        user_id: user.id,
                        jenis_kelamin: user.jenis_kelamin || "-",
                        alamat: user.alamat || "-",
                        pekerjaan: user.pekerjaan || "-",
                        golongan_darah: user.golongan_darah || "-",
                        minat_pelayanan: user.minat_pelayanan || "-",
                        foto_profil: fotoUrlFinal
                    };

                    const dbRes = await fetch(SCRIPT_URL, { method: "POST", body: JSON.stringify(updatedData) });
                    const dbResult = await dbRes.json();

                    if (dbResult.status === "success") {
                        window.currentUser.foto_profil = fotoUrlFinal;
                        localStorage.setItem("user_gereja", JSON.stringify(window.currentUser));
                        showToast("Foto profil berhasil diperbarui!");
                        setTimeout(() => switchTab('profil', false, true), 800);
                    } else {
                        showToast("Gagal menyimpan ke database.", "error");
                    }
                } else {
                    showToast("Gagal mengunggah gambar.", "error");
                }
            } catch (err) {
                showToast("Koneksi bermasalah.", "error");
            }
        };
    };
    reader.readAsDataURL(file);
}

async function trackOnlineUsers() {
    if (!navigator.onLine) return;
    try {
        let userId = "Guest_" + Math.floor(Math.random() * 10000);
        const savedUser = localStorage.getItem("user_gereja");
        if (savedUser) userId = JSON.parse(savedUser).username || JSON.parse(savedUser).nama_lengkap;
        const response = await fetch(`${SCRIPT_URL}?action=pingOnline&user=${encodeURIComponent(userId)}`);
        const result = await response.json();
        if (result.status === 'success') {
            totalOnlineUsers = result.count;
            updateNetworkStatus();
        }
    } catch (err) {
        console.log("Gagal memuat status online.");
    }
}

setTimeout(trackOnlineUsers, 2000);
setInterval(trackOnlineUsers, 120000);

function startGuidedWalkthrough(onComplete) {
    if (localStorage.getItem('gmit_ftue_done') === 'true') {
        if (typeof onComplete === 'function') onComplete();
        return;
    }

    const steps = [
        { getTarget: () => document.getElementById("assistiveBall"), title: "Selamat Datang!", desc: "Selamat datang, silahkan ikuti langkah awal berikut untuk mempermudah mengakses dan menggunakan aplikasi web ini. Ini adalah menu Pengaturan.", preAction: null },
        { getTarget: () => document.querySelector('button[onclick="installPWA()"]'), title: "Pasang ke Beranda", desc: "Gunakan tombol ini untuk menginstal aplikasi PWA langsung ke layar beranda HP Anda.", preAction: () => { if (typeof toggleSidebar === 'function') toggleSidebar(true); } },
        { getTarget: () => document.querySelector('button[onclick="switchTab(\'profil\')"]'), title: "Menu Akun", desc: "Masuk ke menu ini untuk mengakses profil jemaat Anda atau melakukan autentikasi (login/daftar).", preAction: () => { if (typeof toggleSidebar === 'function') toggleSidebar(false); } },
        { getTarget: () => document.getElementById("tabRegBtn"), title: "Daftar Baru", desc: "Jika Anda belum memiliki akun, pilih form pendaftaran ini untuk mengisi kelengkapan data.", preAction: () => { if (typeof renderAuthPageForAction === 'function') renderAuthPageForAction(() => {}); } }
    ];

    let activeTarget = null;
    let originalStyles = {};

    const overlay = document.createElement('div');
    overlay.id = "ftueOverlay";
    overlay.className = "fixed inset-0 bg-slate-950/85 z-[99990] transition-opacity duration-300";
    document.body.appendChild(overlay);

    const tooltip = document.createElement('div');
    tooltip.id = "ftueTooltip";
    tooltip.className = "fixed z-[99999] bg-slate-900 border border-purple-500 p-5 rounded-2xl shadow-[0_10px_40px_rgba(168,85,247,0.4)] w-[90%] max-w-[320px] transition-all duration-500 opacity-0 scale-95 pointer-events-auto";
    document.body.appendChild(tooltip);

    function showStep(index) {
        if (activeTarget) {
            activeTarget.style.cssText = originalStyles.cssText;
            activeTarget.classList.remove("ring-4", "ring-purple-500", "ring-offset-2", "ring-offset-slate-950", "pointer-events-none");
        }
        if (index >= steps.length) { endWalkthrough(); return; }

        const step = steps[index];
        if (step.preAction) step.preAction();

        setTimeout(() => {
            activeTarget = step.getTarget();
            if (!activeTarget) { showStep(index + 1); return; }

            originalStyles.cssText = activeTarget.style.cssText || "";
            const computedPosition = window.getComputedStyle(activeTarget).position;
            if (computedPosition === 'static') activeTarget.style.position = "relative";

            activeTarget.style.zIndex = "99995";
            activeTarget.classList.add("ring-4", "ring-purple-400", "ring-offset-4", "ring-offset-slate-900", "shadow-[0_0_40px_rgba(192,132,252,0.8)]", "bg-slate-800", "pointer-events-none");
            activeTarget.scrollIntoView({ behavior: "smooth", block: "center" });

            const isLast = index === steps.length - 1;
            tooltip.innerHTML = `
                <div class="flex justify-between items-start mb-2"><span class="bg-purple-900/60 text-purple-300 text-[10px] px-2 py-0.5 rounded font-bold">Langkah ${index + 1} dari ${steps.length}</span></div>
                <h3 class="text-sm font-bold text-white mb-1.5">${step.title}</h3>
                <p class="text-xs text-slate-300 leading-relaxed mb-4">${step.desc}</p>
                <div class="flex justify-end gap-2">
                    <button id="ftueSkip" class="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 transition">Lewati</button>
                    <button id="ftueNext" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-1.5 rounded-xl text-xs font-bold transition shadow-md">${isLast ? 'Selesai' : 'Lanjut ❯'}</button>
                </div>
            `;

            const rect = activeTarget.getBoundingClientRect();
            let topPos = rect.bottom + 15;
            const leftPos = (window.innerWidth - tooltip.offsetWidth) / 2;
            if (topPos + 180 > window.innerHeight) topPos = rect.top - tooltip.offsetHeight - 15;

            tooltip.style.top = topPos + "px";
            tooltip.style.left = Math.max(10, leftPos) + "px";
            tooltip.classList.remove("opacity-0", "scale-95");
            tooltip.classList.add("opacity-100", "scale-100");

            document.getElementById("ftueNext").onclick = () => showStep(index + 1);
            document.getElementById("ftueSkip").onclick = endWalkthrough;
        }, 400);
    }

    function endWalkthrough() {
        if (activeTarget) {
            activeTarget.style.cssText = originalStyles.cssText;
            activeTarget.classList.remove("ring-4", "ring-purple-500", "ring-offset-2", "ring-offset-slate-950", "pointer-events-none");
        }
        overlay.remove();
        tooltip.remove();
        localStorage.setItem('gmit_ftue_done', 'true');
        switchTab('home', false, true);
        if (typeof onComplete === 'function') onComplete();
    }

    showStep(0);
}

function setManualViewMode(mode, targetUrl) {
    const normalizedMode = (mode === "desktop" || mode === "lite") ? "desktop" : "mobile";
    sessionStorage.setItem("gmit_manual_view_mode", normalizedMode);
    if (normalizedMode === "desktop") localStorage.setItem("gmit_lite_mode", "true");
    else localStorage.removeItem("gmit_lite_mode");
    if (targetUrl) window.location.href = targetUrl;
}

async function checkYouTubeLiveStatusAutomatically() {
    const borderEl = document.getElementById("livestream-border");
    const badgeEl = document.getElementById("livestream-badge");
    if (!borderEl || !badgeEl) return;

    try {
        const channelId = "UCZ3-3qhAyR8mDb6VTeJOXtA";
        const rssUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`)}`;
        const response = await fetch(rssUrl);
        const data = await response.json();

        if (data && data.contents) {
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(data.contents, "text/xml");
            const entries = xmlDoc.getElementsByTagName("entry");
            if (entries.length > 0) {
                const latestEntry = entries[0];
                const linkElement = latestEntry.getElementsByTagName("link")[0];
                const videoHref = linkElement ? linkElement.getAttribute("href") : "";
                const titleText = latestEntry.getElementsByTagName("title")[0]?.textContent || "";
                const isCurrentlyLive = titleText.toLowerCase().includes("live") || videoHref.includes("watch");

                borderEl.classList.toggle("hidden", !isCurrentlyLive);
                badgeEl.classList.toggle("hidden", !isCurrentlyLive);
            }
        }
    } catch (err) {
        console.log("Gagal mendeteksi status live YouTube secara otomatis", err);
    }
}

// =========================================================================
// FITUR BALOON NOTIFIKASI SEKRETARIAT & KONFIRMASI KEHADIRAN ROSTER
// =========================================================================

window.indexActiveRoster = window.indexActiveRoster || [];
window.indexSelectedRosterItem = null;
window.replacementCandidatesCache = window.replacementCandidatesCache || {};

function parseRosterDateTime(tanggalStr, waktuStr) {
    if (!tanggalStr) return null;
    let baseDate = new Date(tanggalStr);
    if (isNaN(baseDate.getTime())) {
        const parts = String(tanggalStr).split(/[/-]/);
        if (parts.length === 3) baseDate = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
    }
    if (isNaN(baseDate.getTime())) return null;

    const result = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 0, 0, 0);
    if (waktuStr) {
        const match = String(waktuStr).match(/(\d{1,2})[:.](\d{2})/);
        if (match) result.setHours(parseInt(match[1], 10), parseInt(match[2], 10), 0, 0);
    }
    return result;
}

function setSekretariatDutyAlert(isActive, labelText = "Ada Tugas!") {
    const card = document.getElementById("sekretariat-card");
    const balloon = document.getElementById("sekretariat-duty-balloon");
    const textEl = document.getElementById("sekretariat-balloon-text");

    if (textEl && labelText) textEl.innerText = labelText;
    if (card) card.classList.toggle("is-duty-active", Boolean(isActive));
    if (balloon) balloon.classList.toggle("hidden", !isActive);
}

async function checkSekretariatDutyBalloon() {
    const balloon = document.getElementById("sekretariat-duty-balloon");
    const textEl = document.getElementById("sekretariat-balloon-text");
    if (!balloon || !textEl) return;

    let user = window.currentUser;
    if (!user) {
        try {
            const saved = localStorage.getItem("user_gereja");
            if (saved) user = JSON.parse(saved);
        } catch (e) {}
    }
    if (!user || !user.nama_lengkap) {
        setSekretariatDutyAlert(false);
        return;
    }

    try {
        let duties = window.indexActiveRoster;
        if (!duties || duties.length === 0) {
            const response = await fetch(`${SCRIPT_URL}?action=getDutyRoster`);
            const result = await response.json();
            duties = (result && result.status === "success" && Array.isArray(result.data)) ? result.data : [];
            window.indexActiveRoster = duties;
        }

        const myName = user.nama_lengkap.toLowerCase().trim();
        const myDuties = duties.filter(d => {
            const namaPetugas = (d.nama_petugas || "").toLowerCase();
            return namaPetugas.includes(myName) && !namaPetugas.includes(`@${myName}`);
        });
        const swapRequests = duties.filter(d => (d.nama_petugas || "").toLowerCase().includes(`@${myName}`));

        const totalAlerts = myDuties.length + swapRequests.length;
        if (totalAlerts > 0) {
            const label = swapRequests.length > 0 ? `${totalAlerts} Info Tugas / Ganti!` : `${myDuties.length} Jadwal Tugas Anda!`;
            setSekretariatDutyAlert(true, label);
        } else {
            setSekretariatDutyAlert(false);
        }
    } catch (err) {
        setSekretariatDutyAlert(false);
        console.log("Gagal mengecek baloon notifikasi Sekretariat:", err);
    }
}

function canConfirmAttendanceNow(tanggalStr, waktuStr) {
    const eventTime = parseRosterDateTime(tanggalStr, waktuStr);
    if (!eventTime) return false;
    const now = new Date();
    return now.getTime() >= eventTime.getTime() - (30 * 60 * 1000) && now.getTime() <= eventTime.getTime() + (60 * 60 * 1000);
}

function openIndexKonfModal(rosterIdEncoded, isReadyForHadir) {
    const rosterItem = JSON.parse(decodeURIComponent(rosterIdEncoded));
    window.indexSelectedRosterItem = rosterItem;

    document.getElementById("indexKonfIdTugas").value = rosterItem.id || "";
    document.getElementById("indexKonfTaskInfo").innerHTML = `
        <div class="font-bold text-purple-300">${rosterItem.jenis_ibadah || "-"}</div>
        <div>📅 ${rosterItem.tanggal || "-"} • ⏰ ${rosterItem.waktu || "-"}</div>
        <div>📌 Tugas: <b class="text-white">${rosterItem.kategori_tugas || "-"}</b></div>
    `;

    const optHadir = document.getElementById("indexOptHadir");
    const infoWaktu = document.getElementById("indexInfoWaktuKonf");
    const statusSelect = document.getElementById("indexKonfStatus");

    if (isReadyForHadir) {
        optHadir.disabled = false;
        optHadir.text = "Sedia / Hadir";
        infoWaktu.classList.add("hidden");
    } else {
        optHadir.disabled = true;
        optHadir.text = "Sedia / Hadir (Belum waktunya)";
        infoWaktu.classList.remove("hidden");
        if (statusSelect.value === "Hadir") statusSelect.value = "";
    }

    toggleIndexTukarForm();

    const modal = document.getElementById("indexKonfModal");
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}

function closeIndexKonfModal() {
    const modal = document.getElementById("indexKonfModal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.getElementById("indexKonfStatus").value = "";
    document.getElementById("indexKonfKeterangan").value = "";
    const toggleAll = document.getElementById("indexToggleAllCategories");
    if (toggleAll) toggleAll.checked = false;
    const manualInput = document.getElementById("indexKonfPenggantiManual");
    if (manualInput) {
        manualInput.value = "";
        manualInput.classList.add("hidden");
        manualInput.required = false;
    }
    toggleIndexTukarForm();
}

function toggleIndexTukarForm() {
    const val = document.getElementById("indexKonfStatus")?.value || "";
    const area = document.getElementById("indexAreaTukar");
    const inputKet = document.getElementById("indexKonfKeterangan");
    if (!area || !inputKet) return;

    if (val === "Tukar Jadwal" || val === "Tidak Hadir") {
        area.classList.remove("hidden");
        inputKet.required = true;
        populateIndexPenggantiDropdown();
    } else {
        area.classList.add("hidden");
        inputKet.required = false;
    }
}

function toggleIndexPenggantiManual() {
    const select = document.getElementById("indexKonfPengganti");
    const manualInput = document.getElementById("indexKonfPenggantiManual");
    if (!select || !manualInput) return;

    const isManual = select.value === "__MANUAL__";
    manualInput.classList.toggle("hidden", !isManual);
    manualInput.required = isManual;
    if (!isManual) manualInput.value = "";
}

async function populateIndexPenggantiDropdown() {
    const select = document.getElementById("indexKonfPengganti");
    const toggleAll = document.getElementById("indexToggleAllCategories");
    if (!select) return;

    const showAll = toggleAll ? toggleAll.checked : false;
    const item = window.indexSelectedRosterItem || {};
    const kategoriTugas = (item.kategori_tugas || "").trim();
    const user = window.currentUser || JSON.parse(localStorage.getItem("user_gereja") || "{}");
    const myName = (user.nama_lengkap || "").trim();

    select.innerHTML = `<option value="">Memuat daftar kandidat Duty...</option>`;

    const buildFallbackFromRoster = () => {
        const myLower = myName.toLowerCase();
        const names = [];
        (window.indexActiveRoster || []).forEach(r => {
            if (r.nama_petugas) {
                r.nama_petugas.split(",").forEach(n => {
                    const clean = n.replace(/\(.*\)/g, "").replace(/^@/, "").trim();
                    if (clean && clean.toLowerCase() !== myLower && !names.includes(clean)) names.push(clean);
                });
            }
        });
        names.sort((a, b) => a.localeCompare(b, "id"));
        let html = '<option value="">-- Kosongkan jika belum ada --</option>';
        html += names.map(name => `<option value="${name}">${name}</option>`).join("");
        html += '<option value="__MANUAL__">➕ Lainnya (ketik nama manual)</option>';
        select.innerHTML = html;
        toggleIndexPenggantiManual();
    };

    try {
        const cacheKey = `${kategoriTugas.toLowerCase()}|${myName.toLowerCase()}|duty|${showAll ? "all" : "rec"}`;
        let data = window.replacementCandidatesCache[cacheKey];

        if (!data) {
            const url =
                `${SCRIPT_URL}?action=getReplacementCandidates` +
                `&kategori=${encodeURIComponent(kategoriTugas)}` +
                `&exclude=${encodeURIComponent(myName)}` +
                `&source=role` +
                `&requiredRole=Duty` +
                `&allCategories=${showAll ? "1" : "0"}`;
            const res = await fetch(url);
            const json = await res.json();
            if (json && json.status === "success") {
                data = json;
                window.replacementCandidatesCache[cacheKey] = data;
            }
        }

        const recList = Array.isArray(data?.recommended) ? data.recommended : [];
        const otherList = Array.isArray(data?.others) ? data.others : [];

        if (!data || (recList.length === 0 && otherList.length === 0)) {
            buildFallbackFromRoster();
            return;
        }

        let html = '<option value="">-- Kosongkan jika belum ada --</option>';
        if (recList.length > 0) {
            html += `<optgroup label="⭐ Rekomendasi Duty (${kategoriTugas || "Sesuai Tugas"})">`;
            recList.forEach(c => {
                const roleText = Array.isArray(c.roles) ? c.roles.join(", ") : (c.role || "");
                html += `<option value="${c.nama}">${c.nama}${roleText ? ` • ${roleText}` : ""}</option>`;
            });
            html += `</optgroup>`;
        }
        if (showAll && otherList.length > 0) {
            html += `<optgroup label="🔁 Semua Kategori (Role: Duty)">`;
            otherList.forEach(c => {
                const roleText = Array.isArray(c.roles) ? c.roles.join(", ") : (c.role || "");
                html += `<option value="${c.nama}">${c.nama}${roleText ? ` • ${roleText}` : ""}</option>`;
            });
            html += `</optgroup>`;
        }
        html += '<option value="__MANUAL__">➕ Lainnya (ketik nama manual)</option>';
        select.innerHTML = html;
        toggleIndexPenggantiManual();
    } catch (err) {
        buildFallbackFromRoster();
    }
}

async function submitIndexKonfirmasi(e) {
    e.preventDefault();
    const btn = document.getElementById("btnIndexSubmitKonf");
    const origText = btn.innerHTML;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Memproses...`;
    btn.disabled = true;

    try {
        const user = window.currentUser || JSON.parse(localStorage.getItem("user_gereja") || "{}");
        const myName = user.nama_lengkap || "";
        const item = window.indexSelectedRosterItem;
        const status = document.getElementById("indexKonfStatus").value;
        const rawPengganti = document.getElementById("indexKonfPengganti").value;
        const pengganti = rawPengganti === "__MANUAL__"
            ? document.getElementById("indexKonfPenggantiManual").value.trim()
            : rawPengganti;
        const keterangan = document.getElementById("indexKonfKeterangan").value.trim();

        let detailStatus = status;
        if (status === "Tukar Jadwal" || status === "Tidak Hadir") {
            if (pengganti) detailStatus += ` diganti @${pengganti}`;
            if (keterangan) detailStatus += ` - ${keterangan}`;
        }

        const catatanTambahan = status === "Hadir" ? " (Hadir)" : ` (${detailStatus})`;
        const currentFullString = item.nama_petugas || "";
        const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const nameRegex = new RegExp(escapeRegex(myName) + "\\s*(?:\\(.*?\\))?", "gi");

        let namaUpdate = currentFullString.replace(nameRegex, myName + catatanTambahan);
        if (namaUpdate === currentFullString && !currentFullString.toLowerCase().includes(myName.toLowerCase())) {
            namaUpdate = currentFullString ? `${currentFullString}, ${myName}${catatanTambahan}` : `${myName}${catatanTambahan}`;
        }

        await fetch(SCRIPT_URL, {
            method: "POST",
            body: JSON.stringify({ action: "updateRoster", roster_id: item.id, nama_petugas: namaUpdate })
        });

        closeIndexKonfModal();
        showToast("Status kehadiran Anda berhasil diperbarui!");
        window.indexActiveRoster = [];
        await openDutyRoster(true);
    } catch (err) {
        showToast("Gagal mengirim konfirmasi kehadiran.", "error");
    } finally {
        btn.innerHTML = origText;
        btn.disabled = false;
    }
}
