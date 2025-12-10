// ====================================================
// FitZone Challenge - Application Logic
// Author: GitHub Copilot
// Description: Handles all interactivity, data, and real-time updates for the FitZone fitness challenge website.
// ====================================================

class FitZoneApp {
    constructor() {
        // Load achievements from localStorage or initialize empty
        this.achievements = this.loadFromLocalStorage();
        this.currentFilter = 'all';
        this.initializeEventListeners();
        this.startCountdown();
        this.updateLeaderboard();
        this.updateStats();
    }

    // ========================= EVENT LISTENERS =========================
    initializeEventListeners() {
        // Handle achievement form submission
        document.getElementById('achievementForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.logAchievement();
        });

        // Filter buttons for leaderboard
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.updateLeaderboard();
            });
        });

        // Accessibility: focus on first input when modal/form opens
        document.getElementById('participantName').addEventListener('focus', (e) => {
            e.target.select();
        });
    }

    // ========================= LOGGING ACHIEVEMENTS =========================
    logAchievement() {
        // Get form values
        const name = document.getElementById('participantName').value.trim();
        const liftType = document.getElementById('liftType').value;
        const weight = parseInt(document.getElementById('weight').value);
        const sets = parseInt(document.getElementById('sets').value);
        const reps = parseInt(document.getElementById('reps').value);

        // Validate input
        if (!name || !liftType || !weight || sets < 1 || reps < 1) {
            this.showMessage('Please fill in all fields correctly', 'error');
            return;
        }

        // Create achievement object
        const achievement = {
            id: Date.now(),
            name,
            liftType,
            weight,
            sets,
            reps,
            totalVolume: weight * sets * reps,
            date: new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };

        // Save and update UI
        this.achievements.push(achievement);
        this.saveToLocalStorage();
        this.showMessage('Achievement logged! 🎉', 'success');
        this.launchConfetti();
        document.getElementById('achievementForm').reset();
        document.getElementById('sets').value = '1';
        document.getElementById('reps').value = '1';
        this.updateLeaderboard();
        this.updateStats();
    }

    // ========================= LEADERBOARD =========================
    updateLeaderboard() {
        const tbody = document.getElementById('leaderboardBody');
        let filtered = this.achievements;

        // Filter by lift type if needed
        if (this.currentFilter !== 'all') {
            filtered = this.achievements.filter(a => a.liftType === this.currentFilter);
        }

        // Sort by weight (descending)
        filtered.sort((a, b) => b.weight - a.weight);

        // Clear and populate table
        tbody.innerHTML = '';
        if (filtered.length === 0) {
            tbody.innerHTML = '<tr class="empty-state"><td colspan="7">No achievements logged yet. Be the first to lift!</td></tr>';
            return;
        }

        filtered.forEach((achievement, index) => {
            const row = document.createElement('tr');
            const medal = this.getMedalEmoji(index);
            row.innerHTML = `
                <td><strong>${medal} #${index + 1}</strong></td>
                <td>${achievement.name}</td>
                <td><span class="lift-badge">${achievement.liftType}</span></td>
                <td><strong>${achievement.weight}</strong></td>
                <td>${achievement.sets} × ${achievement.reps}</td>
                <td><strong>${achievement.totalVolume.toLocaleString()}</strong></td>
                <td>${achievement.date}</td>
            `;
            tbody.appendChild(row);
        });
    }

    // Medal emoji for top 3
    getMedalEmoji(index) {
        const medals = ['🥇', '🥈', '🥉'];
        return medals[index] || '🏋️';
    }

    // ========================= STATS OVERVIEW =========================
    updateStats() {
        const uniqueParticipants = new Set(this.achievements.map(a => a.name)).size;
        const totalLifts = this.achievements.length;
        const totalWeight = this.achievements.reduce((sum, a) => sum + (a.weight * a.sets * a.reps), 0);
        const maxLift = this.achievements.length > 0 
            ? Math.max(...this.achievements.map(a => a.weight))
            : 0;

        document.getElementById('totalParticipants').textContent = uniqueParticipants;
        document.getElementById('totalLifts').textContent = totalLifts;
        document.getElementById('totalWeight').textContent = totalWeight.toLocaleString() + ' lbs';
        document.getElementById('maxLift').textContent = maxLift + ' lbs';
    }

    // ========================= COUNTDOWN TIMER =========================
    startCountdown() {
        const updateCountdown = () => {
            // Challenge starts on December 20, 5 at 9:00 AM
            const challengeDate = new Date('2025-12-20T09:00:00').getTime();
            const now = new Date().getTime();
            const distance = challengeDate - now;

            if (distance < 0) {
                document.getElementById('days').textContent = '00';
                document.getElementById('hours').textContent = '00';
                document.getElementById('minutes').textContent = '00';
                document.getElementById('seconds').textContent = '00';
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            document.getElementById('days').textContent = String(days).padStart(2, '0');
            document.getElementById('hours').textContent = String(hours).padStart(2, '0');
            document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
            document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
        };
        updateCountdown();
        setInterval(updateCountdown, 1000);
    }

    // ========================= LOCAL STORAGE =========================
    saveToLocalStorage() {
        localStorage.setItem('fitzoneChallengeAchievements', JSON.stringify(this.achievements));
    }

    loadFromLocalStorage() {
        const stored = localStorage.getItem('fitzoneChallengeAchievements');
        let achievements = stored ? JSON.parse(stored) : [];
        // Remove the first two achievements if they exist
        if (achievements.length > 2) {
            achievements = achievements.slice(2);
        } else if (achievements.length > 0) {
            achievements = [];
        }
        return achievements;
    }

    // ========================= UI FEEDBACK =========================
    showMessage(message, type = 'info') {
        // Remove any existing message
        document.querySelectorAll('.success-message').forEach(el => el.remove());
        const messageDiv = document.createElement('div'); 
        messageDiv.className = `success-message ${type}`;
        messageDiv.textContent = message;
        document.body.appendChild(messageDiv);
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }

    // Fun: Launch confetti when achievement is logged
    launchConfetti() {
        // Simple confetti effect using emoji (no external library)
        const confettiContainer = document.createElement('div');
        confettiContainer.style.position = 'fixed';
        confettiContainer.style.left = '50%';
        confettiContainer.style.top = '30%';
        confettiContainer.style.pointerEvents = 'none';
        confettiContainer.style.zIndex = 2000;
        document.body.appendChild(confettiContainer);
        for (let i = 0; i < 24; i++) {
            const conf = document.createElement('span');
            conf.textContent = ['🏋️','💪','🔥','🎉','🥇','🥈','🥉'][Math.floor(Math.random()*7)];
            conf.style.position = 'absolute';
            conf.style.left = `${Math.random()*200-100}px`;
            conf.style.top = `${Math.random()*100-50}px`;
            conf.style.fontSize = `${Math.random()*1.5+1.2}rem`;
            conf.style.opacity = 0.85;
            conf.style.transform = `rotate(${Math.random()*360}deg)`;
            confettiContainer.appendChild(conf);
            setTimeout(() => {
                conf.style.transition = 'all 1.2s cubic-bezier(.17,.67,.83,.67)';
                conf.style.top = `${parseInt(conf.style.top)+120+Math.random()*40}px`;
                conf.style.opacity = 0;
            }, 50);
        }
        setTimeout(() => confettiContainer.remove(), 1800);
    }
}

// ========================= APP INITIALIZATION =========================
document.addEventListener('DOMContentLoaded', () => {
    new FitZoneApp();
});
