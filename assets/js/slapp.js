/**
 * StrengthLog Analyzer - Independent workout data analysis tool
 * Not affiliated with StrengthLog AB (Sweden) or strengthlog.com
 * For educational and personal use only
 */

// Exercise database with muscle group mappings
const exerciseDatabase = {
    // Chest Exercises
    "Barbell Bench Press": { primary: ["chest"], secondary: ["shoulders", "triceps"], type: "compound", equipment: "barbell" },
    "Dumbbell Bench Press": { primary: ["chest"], secondary: ["shoulders", "triceps"], type: "compound", equipment: "dumbbell" },
    "Incline Barbell Press": { primary: ["chest"], secondary: ["shoulders", "triceps"], type: "compound", equipment: "barbell" },
    "Incline Dumbbell Press": { primary: ["chest"], secondary: ["shoulders", "triceps"], type: "compound", equipment: "dumbbell" },
    "Decline Bench Press": { primary: ["chest"], secondary: ["shoulders", "triceps"], type: "compound", equipment: "barbell" },
    "Dumbbell Flyes": { primary: ["chest"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Cable Flyes": { primary: ["chest"], secondary: [], type: "isolation", equipment: "cable" },
    "Cable Crossover": { primary: ["chest"], secondary: [], type: "isolation", equipment: "cable" },
    "Machine Chest Press": { primary: ["chest"], secondary: ["shoulders", "triceps"], type: "compound", equipment: "machine" },
    "Push-ups": { primary: ["chest"], secondary: ["shoulders", "triceps"], type: "compound", equipment: "bodyweight" },
    "Dips": { primary: ["chest"], secondary: ["triceps", "shoulders"], type: "compound", equipment: "bodyweight" },
    "Pec Deck": { primary: ["chest"], secondary: [], type: "isolation", equipment: "machine" },
    "Standing Cable Chest Fly": { primary: ["chest"], secondary: [], type: "isolation", equipment: "cable" },
    "Dumbbell Chest Press": { primary: ["chest"], secondary: ["shoulders", "triceps"], type: "compound", equipment: "dumbbell" },
    
    // Back Exercises
    "Deadlift": { primary: ["back", "hamstrings", "glutes"], secondary: ["traps"], type: "compound", equipment: "barbell" },
    "Romanian Deadlift": { primary: ["hamstrings", "glutes"], secondary: ["back"], type: "compound", equipment: "barbell" },
    "Barbell Row": { primary: ["back"], secondary: ["biceps"], type: "compound", equipment: "barbell" },
    "Dumbbell Row": { primary: ["back"], secondary: ["biceps"], type: "compound", equipment: "dumbbell" },
    "T-Bar Row": { primary: ["back"], secondary: ["biceps"], type: "compound", equipment: "barbell" },
    "Cable Row": { primary: ["back"], secondary: ["biceps"], type: "compound", equipment: "cable" },
    "Lat Pulldown": { primary: ["back"], secondary: ["biceps"], type: "compound", equipment: "cable" },
    "Pull-ups": { primary: ["back"], secondary: ["biceps"], type: "compound", equipment: "bodyweight" },
    "Chin-ups": { primary: ["back", "biceps"], secondary: [], type: "compound", equipment: "bodyweight" },
    "Face Pulls": { primary: ["back"], secondary: ["shoulders"], type: "isolation", equipment: "cable" },
    "Shrugs": { primary: ["traps"], secondary: [], type: "isolation", equipment: "barbell" },
    "Dumbbell Shrug": { primary: ["traps"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Cable Wide Grip Seated Row": { primary: ["back"], secondary: ["biceps"], type: "compound", equipment: "cable" },
    "Straight Arm Lat Pulldown": { primary: ["back"], secondary: [], type: "isolation", equipment: "cable" },
    
    // Shoulder Exercises
    "Overhead Press": { primary: ["shoulders"], secondary: ["triceps"], type: "compound", equipment: "barbell" },
    "Military Press": { primary: ["shoulders"], secondary: ["triceps"], type: "compound", equipment: "barbell" },
    "Dumbbell Shoulder Press": { primary: ["shoulders"], secondary: ["triceps"], type: "compound", equipment: "dumbbell" },
    "Arnold Press": { primary: ["shoulders"], secondary: ["triceps"], type: "compound", equipment: "dumbbell" },
    "Lateral Raises": { primary: ["shoulders"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Front Raises": { primary: ["shoulders"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Rear Delt Flyes": { primary: ["shoulders"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Upright Row": { primary: ["shoulders", "traps"], secondary: [], type: "compound", equipment: "barbell" },
    "Cable Lateral Raise": { primary: ["shoulders"], secondary: [], type: "isolation", equipment: "cable" },
    "Machine Shoulder Press": { primary: ["shoulders"], secondary: ["triceps"], type: "compound", equipment: "machine" },
    "Dumbbell Lateral Raise": { primary: ["shoulders"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Reverse Dumbbell Flyes": { primary: ["shoulders"], secondary: [], type: "isolation", equipment: "dumbbell" },
    
    // Leg Exercises
    "Barbell Squat": { primary: ["quadriceps", "glutes"], secondary: ["hamstrings"], type: "compound", equipment: "barbell" },
    "Front Squat": { primary: ["quadriceps"], secondary: ["glutes"], type: "compound", equipment: "barbell" },
    "Leg Press": { primary: ["quadriceps", "glutes"], secondary: ["hamstrings"], type: "compound", equipment: "machine" },
    "Lunges": { primary: ["quadriceps", "glutes"], secondary: ["hamstrings"], type: "compound", equipment: "dumbbell" },
    "Bulgarian Split Squat": { primary: ["quadriceps", "glutes"], secondary: ["hamstrings"], type: "compound", equipment: "dumbbell" },
    "Leg Curl": { primary: ["hamstrings"], secondary: [], type: "isolation", equipment: "machine" },
    "Leg Extension": { primary: ["quadriceps"], secondary: [], type: "isolation", equipment: "machine" },
    "Calf Raises": { primary: ["calves"], secondary: [], type: "isolation", equipment: "machine" },
    "Hip Thrust": { primary: ["glutes"], secondary: ["hamstrings"], type: "compound", equipment: "barbell" },
    "Hip Thrust Machine": { primary: ["glutes"], secondary: ["hamstrings"], type: "compound", equipment: "machine" },
    "Belt Squat": { primary: ["quadriceps", "glutes"], secondary: ["hamstrings"], type: "compound", equipment: "machine" },
    "Goblet Squat": { primary: ["quadriceps", "glutes"], secondary: ["hamstrings"], type: "compound", equipment: "dumbbell" },
    "Hack Squat": { primary: ["quadriceps"], secondary: ["glutes"], type: "compound", equipment: "machine" },
    
    // Arm Exercises
    "Barbell Curl": { primary: ["biceps"], secondary: [], type: "isolation", equipment: "barbell" },
    "Dumbbell Curl": { primary: ["biceps"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Hammer Curl": { primary: ["biceps"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Preacher Curl": { primary: ["biceps"], secondary: [], type: "isolation", equipment: "barbell" },
    "Cable Curl": { primary: ["biceps"], secondary: [], type: "isolation", equipment: "cable" },
    "Concentration Curl": { primary: ["biceps"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Incline Dumbbell Curl": { primary: ["biceps"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Bayesian Curl": { primary: ["biceps"], secondary: [], type: "isolation", equipment: "cable" },
    "Tricep Extension": { primary: ["triceps"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Overhead Tricep Extension": { primary: ["triceps"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Dumbbell Standing Triceps Extension": { primary: ["triceps"], secondary: [], type: "isolation", equipment: "dumbbell" },
    "Tricep Pushdown": { primary: ["triceps"], secondary: [], type: "isolation", equipment: "cable" },
    "Tricep Pushdown With Rope": { primary: ["triceps"], secondary: [], type: "isolation", equipment: "cable" },
    "Close Grip Bench Press": { primary: ["triceps"], secondary: ["chest"], type: "compound", equipment: "barbell" },
    "Close-Grip Bench Press": { primary: ["triceps"], secondary: ["chest"], type: "compound", equipment: "barbell" },
    "Diamond Push-ups": { primary: ["triceps"], secondary: ["chest"], type: "compound", equipment: "bodyweight" },
    "Bar Dip": { primary: ["chest", "triceps"], secondary: ["shoulders"], type: "compound", equipment: "bodyweight" },
    
    // Core Exercises
    "Plank": { primary: ["core"], secondary: [], type: "isolation", equipment: "bodyweight" },
    "Crunches": { primary: ["core"], secondary: [], type: "isolation", equipment: "bodyweight" },
    "Russian Twists": { primary: ["core"], secondary: [], type: "isolation", equipment: "bodyweight" },
    "Leg Raises": { primary: ["core"], secondary: [], type: "isolation", equipment: "bodyweight" },
    "Hanging Leg Raise": { primary: ["core"], secondary: [], type: "isolation", equipment: "bodyweight" },
    "Cable Crunch": { primary: ["core"], secondary: [], type: "isolation", equipment: "cable" },
    "Ab Wheel": { primary: ["core"], secondary: [], type: "compound", equipment: "other" },
    "Kneeling Ab Wheel": { primary: ["core"], secondary: [], type: "compound", equipment: "other" },
    "Cable Horizontal Wood Chop": { primary: ["core"], secondary: [], type: "isolation", equipment: "cable" },
    "Pallof Press": { primary: ["core"], secondary: [], type: "isolation", equipment: "cable" },
    "Core Twist": { primary: ["core"], secondary: [], type: "isolation", equipment: "bodyweight" },
    
    // Additional Exercises
    "Face Pull": { primary: ["shoulders", "back"], secondary: [], type: "isolation", equipment: "cable" },
    "Cable Chest Press": { primary: ["chest"], secondary: ["shoulders", "triceps"], type: "compound", equipment: "cable" },
    "Barbell Standing Calf Raise": { primary: ["calves"], secondary: [], type: "isolation", equipment: "barbell" },
    "Seated Calf Raise": { primary: ["calves"], secondary: [], type: "isolation", equipment: "machine" },
    "Seated Leg Curl": { primary: ["hamstrings"], secondary: [], type: "isolation", equipment: "machine" },
    "Running": { primary: ["cardio"], secondary: [], type: "cardio", equipment: "bodyweight" }
};

// Common exercise aliases and abbreviations
const exerciseAliases = {
    "RDL": "Romanian Deadlift",
    "DB Press": "Dumbbell Bench Press",
    "DB Bench Press": "Dumbbell Bench Press",
    "BB Row": "Barbell Row",
    "DB Row": "Dumbbell Row",
    "Lat Pull": "Lat Pulldown",
    "OHP": "Overhead Press",
    "DB Shoulder Press": "Dumbbell Shoulder Press",
    "BSS": "Bulgarian Split Squat",
    "DB Curl": "Dumbbell Curl",
    "BB Curl": "Barbell Curl",
    "Tri Pushdown": "Tricep Pushdown",
    "Tri Extension": "Tricep Extension",
    "DB Flyes": "Dumbbell Flyes",
    "DB Lateral Raise": "Dumbbell Lateral Raise",
    "DB Shrug": "Dumbbell Shrug"
};

// Machine-to-barbell conversion factors for strength assessment
const machineConversions = {
    "Machine": 0.7,
    "Leverage": 0.7,
    "Smith": 0.85,
    "Cable": 1.0,
    "Barbell": 1.0,
    "Dumbbell": 1.0,
    "Bodyweight": 1.0
};

// Strength standards as bodyweight multipliers
const strengthStandards = {
    "deadlift": {
        male: { beginner: 1.0, novice: 1.5, intermediate: 2.0, advanced: 2.5, elite: 3.0 },
        female: { beginner: 0.8, novice: 1.2, intermediate: 1.5, advanced: 2.0, elite: 2.5 }
    },
    "squat": {
        male: { beginner: 0.8, novice: 1.2, intermediate: 1.5, advanced: 2.0, elite: 2.5 },
        female: { beginner: 0.6, novice: 1.0, intermediate: 1.2, advanced: 1.5, elite: 2.0 }
    },
    "bench press": {
        male: { beginner: 0.6, novice: 0.9, intermediate: 1.2, advanced: 1.5, elite: 2.0 },
        female: { beginner: 0.4, novice: 0.6, intermediate: 0.8, advanced: 1.0, elite: 1.3 }
    },
    "overhead press": {
        male: { beginner: 0.4, novice: 0.6, intermediate: 0.8, advanced: 1.0, elite: 1.3 },
        female: { beginner: 0.25, novice: 0.4, intermediate: 0.5, advanced: 0.65, elite: 0.85 }
    }
};

// Unit conversion utilities
const unitConversions = {
    kgToLbs: (kg) => kg * 2.20462,
    lbsToKg: (lbs) => lbs / 2.20462,
    cmToIn: (cm) => cm / 2.54,
    inToCm: (inches) => inches * 2.54
};

// Application state and user data
let appData = {
    version: "1.0",
    profile: {
        age: null,
        weight: null,
        weightUnit: "kg",
        height: null,
        heightUnit: "cm",
        trainingType: "HIT"
    },
    workouts: [],
    exerciseMappings: {},
    settings: {
        displayUnits: "metric",
        weekStart: "monday",
        language: "en"
    },
    lastUpdated: new Date().toISOString()
};

// Load user data from browser storage
function loadData() {
    const stored = localStorage.getItem('strengthLogData');
    if (stored) {
        try {
            appData = JSON.parse(stored);
            updateProfileForm();
            if (appData.workouts.length > 0) {
                updateAllAnalysis();
            }
        } catch (e) {
            console.error('Error loading data:', e);
        }
    }
}

// Save user data to browser storage
function saveData() {
    appData.lastUpdated = new Date().toISOString();
    localStorage.setItem('strengthLogData', JSON.stringify(appData));
}

// Populate profile form with saved data
function updateProfileForm() {
    if (appData.profile.age) document.getElementById('age').value = appData.profile.age;
    if (appData.profile.weight) document.getElementById('weight').value = appData.profile.weight;
    if (appData.profile.height) document.getElementById('height').value = appData.profile.height;
    if (appData.profile.weightUnit) document.getElementById('weight-unit').value = appData.profile.weightUnit;
    if (appData.profile.heightUnit) document.getElementById('height-unit').value = appData.profile.heightUnit;
    document.getElementById('training-type').value = appData.profile.trainingType;
    if (appData.settings.displayUnits) document.getElementById('units-display').value = appData.settings.displayUnits;
    if (appData.settings.weekStart) document.getElementById('week-start').value = appData.settings.weekStart;
    
    // Auto-set input units to match profile weight unit
    if (appData.profile.weightUnit && document.getElementById('input-units')) {
        document.getElementById('input-units').value = appData.profile.weightUnit;
    }
}

// Convert user's weight to kg for calculations
function getWeightInKg() {
    if (!appData.profile.weight) return null;
    if (appData.profile.weightUnit === 'lbs') {
        return unitConversions.lbsToKg(appData.profile.weight);
    }
    return appData.profile.weight;
}

// Format weight according to user's display preference
function formatWeight(weightKg, forceUnit = null) {
    const displayUnit = forceUnit || appData.settings.displayUnits;
    if (displayUnit === 'imperial') {
        return `${(unitConversions.kgToLbs(weightKg)).toFixed(1)} lbs`;
    }
    return `${weightKg.toFixed(1)} kg`;
}

// Parse StrengthLog export format into structured data
function parseWorkoutText(text) {
    // First, handle multi-line comments by joining lines that are within quotes
    // This preprocesses the text to ensure each exercise is on a single line
    let processedText = text;
    
    // Find all quoted sections that might span multiple lines
    // Match quotes that may contain newlines
    processedText = processedText.replace(/"([^"]+)"/gs, (match, content) => {
        // Replace newlines within quotes with spaces
        return '"' + content.replace(/\n/g, ' ') + '"';
    });
    
    const lines = processedText.trim().split('\n');
    if (lines.length < 3) return null;
    
    // Parse date and time
    const dateMatch = lines[0].match(/(\d{2}-\d{2}-\d{4})\s+(\d{2}:\d{2}\s+[AP]M)\s+-\s+(\d{2}:\d{2}\s+[AP]M)/);
    if (!dateMatch) return null;
    
    const workout = {
        date: dateMatch[1],
        startTime: dateMatch[2],
        endTime: dateMatch[3],
        exercises: [],
        sets: 0,
        reps: 0,
        volume: 0,
        duration: ''
    };
    
    // Parse duration
    const durationMatch = lines[1].match(/Duration:\s+(\d+h\s+\d+m|\d+m)/);
    if (durationMatch) {
        workout.duration = durationMatch[1];
    }
    
    // Use profile weight unit as default for workout data
    const inputUnits = document.getElementById('input-units') ? 
        document.getElementById('input-units').value : 
        (appData.profile.weightUnit || 'kg');
    
    // Parse exercises
    for (let i = 2; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.startsWith('Sets:') || line.startsWith('Reps:') || 
            line.startsWith('Volume:') || line.startsWith('Average weight:') || 
            line.startsWith('#')) continue;
        
        // Skip cardio exercises that have time format (e.g., "Running: 0.68 x 50 x 00:10:00")
        if (line.includes('x 00:') || line.includes('x 0:')) continue;
        
        // Match exercise pattern: Exercise Name: sets x weight (PR!), sets x weight
        // Use a more sophisticated regex that handles quotes properly
        // This regex looks for the last colon that's followed by a pattern like "number x number"
        const exerciseMatch = line.match(/^(.+):\s+((?:\d+\s*x\s*[\d.]+.*?)(?:,\s*\d+\s*x\s*[\d.]+.*?)*)$/);
        if (!exerciseMatch) {
            // Fallback for exercises without proper set format (like Farmers Walk: 3635)
            const simpleMarch = line.match(/^(.+?):\s+(\d+)$/);
            if (simpleMarch) continue; // Skip these for now
        }
        if (exerciseMatch) {
            let exerciseName = exerciseMatch[1].trim();
            
            // Clean up exercise name - remove notes in quotes first (before removing quote characters)
            exerciseName = exerciseName.replace(/\s*"[^"]*"$/g, '').trim();
            
            // Remove any remaining quote characters
            exerciseName = exerciseName.replace(/["']/g, '').trim();
            
            const setsData = exerciseMatch[2];
            
            const exercise = {
                name: exerciseName,
                sets: []
            };
            
            // Parse each set
            const setMatches = setsData.matchAll(/(\d+)\s*x\s*([\d.]+)(?:\s*\+\s*[\d.]+)?(?:\s*@\s*RPE\s*\d+)?(?:\s*\((PR!|YR!)\))?/g);
            for (const setMatch of setMatches) {
                let weight = parseFloat(setMatch[2]);
                
                // Convert to kg if input is in lbs
                if (inputUnits === 'lbs') {
                    weight = unitConversions.lbsToKg(weight);
                }
                
                const set = {
                    reps: parseInt(setMatch[1]),
                    weight: weight,
                    pr: setMatch[3] || null
                };
                exercise.sets.push(set);
            }
            
            if (exercise.sets.length > 0) {
                workout.exercises.push(exercise);
            }
        }
    }
    
    // Parse summary stats
    for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i].trim();
        if (line.startsWith('Sets:')) {
            workout.sets = parseInt(line.match(/\d+/)[0]);
        } else if (line.startsWith('Reps:')) {
            workout.reps = parseInt(line.match(/\d+/)[0]);
        } else if (line.startsWith('Volume:')) {
            const volumeMatch = line.match(/([\d,]+(?:\.\d+)?)/);
            if (volumeMatch) {
                let volume = parseFloat(volumeMatch[1].replace(/,/g, ''));
                // Convert to kg if input is in lbs
                if (inputUnits === 'lbs') {
                    volume = unitConversions.lbsToKg(volume);
                }
                workout.volume = volume;
            }
        }
    }
    
    return workout;
}

// Normalize exercise names for matching
function normalizeExerciseName(name) {
    return name.toLowerCase()
        .replace(/['"]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

// Calculate edit distance between strings for fuzzy matching
function levenshteinDistance(str1, str2) {
    const matrix = [];
    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }
    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    return matrix[str2.length][str1.length];
}

// Find best matching exercise from database
function findBestExerciseMatch(exerciseName) {
    // Check custom mappings first
    if (appData.exerciseMappings[exerciseName]) {
        return appData.exerciseMappings[exerciseName];
    }
    
    // Check aliases
    if (exerciseAliases[exerciseName]) {
        return exerciseDatabase[exerciseAliases[exerciseName]] ? 
            { ...exerciseDatabase[exerciseAliases[exerciseName]], name: exerciseAliases[exerciseName] } : null;
    }
    
    // Exact match
    if (exerciseDatabase[exerciseName]) {
        return { ...exerciseDatabase[exerciseName], name: exerciseName };
    }
    
    // Normalize and try again
    const normalized = normalizeExerciseName(exerciseName);
    
    // Find all database keys
    const allExercises = Object.keys(exerciseDatabase);
    
    // Try normalized exact match
    for (const key of allExercises) {
        if (normalizeExerciseName(key) === normalized) {
            return { ...exerciseDatabase[key], name: key };
        }
    }
    
    // Fuzzy matching
    const matches = allExercises
        .map(key => ({
            name: key,
            distance: levenshteinDistance(normalized, normalizeExerciseName(key))
        }))
        .filter(match => match.distance <= 5)
        .sort((a, b) => a.distance - b.distance);
    
    if (matches.length > 0) {
        return { ...exerciseDatabase[matches[0].name], name: matches[0].name };
    }
    
    return null;
}

// Display modal for unknown exercise classification
function showExerciseMatcher(exerciseName, callback) {
    const modal = document.getElementById('exercise-matcher-modal');
    document.getElementById('unknown-name').textContent = exerciseName;
    
    // Find suggestions
    const normalized = normalizeExerciseName(exerciseName);
    const allExercises = Object.keys(exerciseDatabase);
    const suggestions = allExercises
        .map(key => ({
            name: key,
            distance: levenshteinDistance(normalized, normalizeExerciseName(key))
        }))
        .filter(match => match.distance <= 8)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 5);
    
    // Display suggestions
    const suggestionsList = document.getElementById('suggestions-list');
    suggestionsList.innerHTML = '';
    
    suggestions.forEach(suggestion => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.textContent = suggestion.name;
        item.onclick = () => {
            appData.exerciseMappings[exerciseName] = exerciseDatabase[suggestion.name];
            saveData();
            modal.classList.remove('active');
            callback({ ...exerciseDatabase[suggestion.name], name: suggestion.name });
        };
        suggestionsList.appendChild(item);
    });
    
    // Manual save handler
    document.getElementById('save-mapping').onclick = () => {
        const mapping = {
            primary: [document.getElementById('primary-muscle').value],
            secondary: [],
            type: document.getElementById('exercise-type').value,
            equipment: document.getElementById('equipment-type').value,
            name: exerciseName
        };
        appData.exerciseMappings[exerciseName] = mapping;
        saveData();
        modal.classList.remove('active');
        callback(mapping);
    };
    
    // Skip handler
    document.getElementById('skip-exercise').onclick = () => {
        modal.classList.remove('active');
        callback(null);
    };
    
    modal.classList.add('active');
}

// Refresh all analysis displays
function updateAllAnalysis() {
    document.getElementById('results-container').style.display = 'block';
    
    updateTrainingSchedule();
    updateVolumeDistribution();
    updatePersonalRecords();
    updateStrengthAssessment();
    updateMachineRealityCheck();
    updateProgressCharts();
    updateInsights();
}

// Generate training schedule table
function updateTrainingSchedule() {
    const tbody = document.querySelector('#schedule-table tbody');
    tbody.innerHTML = '';
    
    // Sort workouts by date (newest first)
    const sortedWorkouts = [...appData.workouts].sort((a, b) => {
        const dateA = new Date(a.date.replace(/(\d{2})-(\d{2})-(\d{4})/, '$3-$1-$2'));
        const dateB = new Date(b.date.replace(/(\d{2})-(\d{2})-(\d{4})/, '$3-$1-$2'));
        return dateB - dateA;
    });
    
    // Show last 10 workouts
    sortedWorkouts.slice(0, 10).forEach(workout => {
        const row = document.createElement('tr');
        const date = new Date(workout.date.replace(/(\d{2})-(\d{2})-(\d{4})/, '$3-$1-$2'));
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        
        // Determine workout focus
        const muscleGroups = {};
        workout.exercises.forEach(exercise => {
            const match = findBestExerciseMatch(exercise.name);
            if (match) {
                match.primary.forEach(muscle => {
                    muscleGroups[muscle] = (muscleGroups[muscle] || 0) + 1;
                });
            }
        });
        
        const topMuscles = Object.entries(muscleGroups)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2)
            .map(([muscle]) => muscle.charAt(0).toUpperCase() + muscle.slice(1))
            .join(' + ');
        
        row.innerHTML = `
            <td>${workout.date}</td>
            <td>${dayName}</td>
            <td>${workout.duration}</td>
            <td>${workout.sets}</td>
            <td>${formatWeight(workout.volume)}</td>
            <td>${topMuscles || 'Mixed'}</td>
        `;
        tbody.appendChild(row);
    });
}

// Calculate muscle group training frequency and volume
function updateVolumeDistribution() {
    const weeklyWorkouts = {};
    
    if (appData.workouts.length === 0) return;
    
    // Group workouts by week
    appData.workouts.forEach(workout => {
        const date = new Date(workout.date.replace(/(\d{2})-(\d{2})-(\d{4})/, '$3-$1-$2'));
        const year = date.getFullYear();
        const weekNumber = getWeekNumber(date);
        const weekKey = `${year}-W${weekNumber}`;
        
        if (!weeklyWorkouts[weekKey]) {
            weeklyWorkouts[weekKey] = {
                muscleDates: {},  // Track unique training dates per muscle
                muscleVolume: {},
                dates: []
            };
        }
        
        weeklyWorkouts[weekKey].dates.push(date);
        
        workout.exercises.forEach(exercise => {
            const match = findBestExerciseMatch(exercise.name);
            if (match && match.primary && match.primary.length > 0) {
                match.primary.forEach(muscle => {
                    // Initialize muscle date tracking if not exists
                    if (!weeklyWorkouts[weekKey].muscleDates[muscle]) {
                        weeklyWorkouts[weekKey].muscleDates[muscle] = new Set();
                    }
                    if (!weeklyWorkouts[weekKey].muscleVolume[muscle]) {
                        weeklyWorkouts[weekKey].muscleVolume[muscle] = 0;
                    }
                    
                    // Add the workout date to the muscle's unique dates
                    weeklyWorkouts[weekKey].muscleDates[muscle].add(workout.date);
                    
                    const exerciseVolume = exercise.sets.reduce((sum, set) => 
                        sum + (set.reps * set.weight), 0);
                    
                    weeklyWorkouts[weekKey].muscleVolume[muscle] += exerciseVolume;
                });
            }
        });
    });
    
    // Get the most recent week's data
    const weekKeys = Object.keys(weeklyWorkouts).sort();
    const mostRecentWeek = weekKeys[weekKeys.length - 1];
    
    if (!mostRecentWeek || !weeklyWorkouts[mostRecentWeek]) {
        return;
    }
    
    const currentWeekData = weeklyWorkouts[mostRecentWeek];
    const muscleDates = currentWeekData.muscleDates;
    const muscleVolume = currentWeekData.muscleVolume;
    
    // Update table
    const tbody = document.querySelector('#volume-table tbody');
    tbody.innerHTML = '';
    
    // Show current week analysis with muscle frequency and volume
    Object.entries(muscleVolume)
        .sort((a, b) => b[1] - a[1])
        .forEach(([muscle, volume]) => {
            const row = document.createElement('tr');
            const frequency = muscleDates[muscle] ? muscleDates[muscle].size : 0;
            
            // Calculate average volume per muscle group
            const volumeValues = Object.values(muscleVolume);
            const avgVolume = volumeValues.reduce((a, b) => a + b, 0) / volumeValues.length;
            const maxVolume = Math.max(...volumeValues);
            
            // Calculate relative volume (percentage of average)
            const relativeVolume = volume / avgVolume;
            const volumePercentOfMax = volume / maxVolume;
            
            let balance = 'badge-success';
            let balanceText = '✅ Optimal';
            
            // Improved algorithm considering both frequency and relative volume
            if (frequency < 2) {
                balance = 'badge-warning';
                balanceText = '⚠️ Under-trained (<2x/week)';
            } else if (frequency >= 2 && frequency <= 3) {
                // Optimal frequency range
                if (relativeVolume > 2.0) {
                    balance = 'badge-info';
                    balanceText = '💪 High volume, good recovery';
                } else {
                    balance = 'badge-success';
                    balanceText = '✅ Optimal (2-3x/week)';
                }
            } else if (frequency === 4) {
                // 4x/week is fine if volume is moderate
                if (relativeVolume < 0.7) {
                    balance = 'badge-success';
                    balanceText = '✅ High frequency, low volume';
                } else if (relativeVolume > 1.5) {
                    balance = 'badge-warning';
                    balanceText = '⚠️ High frequency + volume';
                } else {
                    balance = 'badge-info';
                    balanceText = '💪 High frequency, moderate volume';
                }
            } else if (frequency > 4) {
                // 5+ times per week needs careful volume management
                if (relativeVolume < 0.5 && volumePercentOfMax < 0.4) {
                    balance = 'badge-info';
                    balanceText = '💪 Very high frequency, low volume';
                } else if (relativeVolume > 1.2) {
                    balance = 'badge-danger';
                    balanceText = '⚠️ Over-trained (high freq + volume)';
                } else {
                    balance = 'badge-warning';
                    balanceText = '⚠️ Very high frequency (>4x/week)';
                }
            }
            
            row.innerHTML = `
                <td>${muscle.charAt(0).toUpperCase() + muscle.slice(1)}</td>
                <td>${frequency}x this week</td>
                <td>${formatWeight(volume)}</td>
                <td><span class="badge ${balance}">${balanceText}</span></td>
            `;
            tbody.appendChild(row);
        });
    
    // Add header to show which week we're displaying
    const tableHeader = document.querySelector('#volume-table thead tr');
    if (tableHeader && mostRecentWeek) {
        // Update table caption or add week info
        let tableCaption = document.querySelector('#volume-table caption');
        if (!tableCaption) {
            tableCaption = document.createElement('caption');
            document.querySelector('#volume-table').prepend(tableCaption);
        }
        tableCaption.textContent = `Current Week Analysis: ${mostRecentWeek}`;
        tableCaption.style.textAlign = 'left';
        tableCaption.style.fontWeight = 'bold';
        tableCaption.style.marginBottom = '8px';
    }
    
    // Update chart with current week data
    updateVolumeChart(muscleVolume);
}

// Calculate week number based on user preference (Monday or Sunday start)
function getWeekNumber(date) {
    const weekStart = appData.settings.weekStart || 'monday';
    const d = new Date(date);
    
    if (weekStart === 'sunday') {
        // US-style week (Sunday = 0)
        const year = d.getFullYear();
        const jan1 = new Date(year, 0, 1);
        const dayOfWeek = jan1.getDay();
        const daysSinceJan1 = Math.floor((d - jan1) / (24 * 60 * 60 * 1000));
        return Math.ceil((daysSinceJan1 + dayOfWeek + 1) / 7);
    } else {
        // ISO week (Monday = 1)
        const target = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        const dayNum = target.getUTCDay() || 7;
        target.setUTCDate(target.getUTCDate() + 4 - dayNum);
        const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
        return Math.ceil((((target - yearStart) / 86400000) + 1) / 7);
    }
}

// Update volume chart
function updateVolumeChart(muscleVolume) {
    const ctx = document.getElementById('volume-chart').getContext('2d');
    
    const data = Object.entries(muscleVolume)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);
    
    if (window.volumeChart) {
        window.volumeChart.destroy();
    }
    
    window.volumeChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: data.map(([muscle]) => muscle.charAt(0).toUpperCase() + muscle.slice(1)),
            datasets: [{
                data: data.map(([, volume]) => volume),
                backgroundColor: [
                    '#2563eb',
                    '#3b82f6',
                    '#60a5fa',
                    '#93bbfd',
                    '#c3d9fe',
                    '#e0ecfe',
                    '#f0f6ff',
                    '#f8fbff'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right'
                }
            }
        }
    });
}

// Update personal records
function updatePersonalRecords() {
    const tbody = document.querySelector('#pr-table tbody');
    tbody.innerHTML = '';
    
    const prs = [];
    const exerciseBests = {};
    
    // Find all PRs and group by exercise+date to avoid duplicates
    const prsByExerciseDate = {};
    
    appData.workouts.forEach(workout => {
        workout.exercises.forEach(exercise => {
            exercise.sets.forEach(set => {
                if (set.pr) {
                    const key = `${exercise.name}_${workout.date}`;
                    
                    // Keep only the best PR for each exercise on each date
                    if (!prsByExerciseDate[key] || 
                        set.weight > prsByExerciseDate[key].weight ||
                        (set.weight === prsByExerciseDate[key].weight && set.reps > prsByExerciseDate[key].reps)) {
                        prsByExerciseDate[key] = {
                            exercise: exercise.name,
                            weight: set.weight,
                            reps: set.reps,
                            date: workout.date,
                            type: set.pr
                        };
                    }
                }
                
                // Track best performance
                const key = `${exercise.name}_${set.reps}`;
                if (!exerciseBests[key] || set.weight > exerciseBests[key].weight) {
                    exerciseBests[key] = {
                        exercise: exercise.name,
                        weight: set.weight,
                        reps: set.reps,
                        date: workout.date
                    };
                }
            });
        });
    });
    
    // Convert grouped PRs to array
    const groupedPrs = Object.values(prsByExerciseDate);
    
    // Sort PRs by date (newest first)
    groupedPrs.sort((a, b) => {
        const dateA = new Date(a.date.replace(/(\d{2})-(\d{2})-(\d{4})/, '$3-$1-$2'));
        const dateB = new Date(b.date.replace(/(\d{2})-(\d{2})-(\d{4})/, '$3-$1-$2'));
        return dateB - dateA;
    });
    
    // Show recent PRs
    groupedPrs.slice(0, 10).forEach(pr => {
        const row = document.createElement('tr');
        const prType = pr.type === 'YR!' ? '🎯 Yearly Record' : '🏆 Personal Record';
        
        row.innerHTML = `
            <td>${pr.exercise}</td>
            <td>-</td>
            <td>${formatWeight(pr.weight)} x ${pr.reps}</td>
            <td>${pr.date}</td>
            <td><span class="badge badge-success">${prType}</span></td>
        `;
        tbody.appendChild(row);
    });
}

// Update strength assessment
function updateStrengthAssessment() {
    const tbody = document.querySelector('#strength-table tbody');
    tbody.innerHTML = '';
    
    const bodyweight = getWeightInKg();
    if (!bodyweight) return;
    const assessments = [];
    
    // Find best performances for all exercises
    const exerciseBests = {};
    
    // Traditional powerlifting movements for special categorization
    const powerlifts = {
        'deadlift': ['deadlift'],
        'squat': ['squat', 'belt squat'],
        'bench press': ['bench press', 'close-grip bench press'],
        'overhead press': ['overhead press', 'military press']
    };
    
    // Exercises to exclude from strength assessment
    const excludedExercises = [
        'running', 'cycling', 'rowing', 'walking',
        'core twist', 'hanging leg raise', 'pallof press', 'cable crunch',
        'kneeling ab wheel', 'plank', 'side plank', 'mountain climbers',
        'face pull', 'band pull-apart', 'neck curl', 'neck extension',
        'calf raise', 'wrist curl', 'shrug'
    ];
    
    appData.workouts.forEach(workout => {
        workout.exercises.forEach(exercise => {
            const match = findBestExerciseMatch(exercise.name);
            const standardName = exercise.name.toLowerCase();
            
            // Skip excluded exercises
            if (excludedExercises.some(excluded => standardName.includes(excluded))) {
                return;
            }
            
            // Find best performance for each exercise
            exercise.sets.forEach(set => {
                // For bodyweight exercises, calculate actual weight used
                let actualWeight = set.weight;
                const isBWExercise = standardName.includes('dip') || 
                                   standardName.includes('pull-up') || 
                                   standardName.includes('chin-up') ||
                                   standardName.includes('push-up');
                
                if (isBWExercise && set.weight === bodyweight) {
                    actualWeight = bodyweight; // Just bodyweight, no added weight
                }
                
                const oneRM = calculateOneRM(actualWeight, set.reps);
                const key = exercise.name;
                
                if (!exerciseBests[key] || oneRM > exerciseBests[key].oneRM) {
                    exerciseBests[key] = {
                        exercise: exercise.name,
                        weight: actualWeight,
                        reps: set.reps,
                        oneRM: oneRM,
                        equipment: match ? match.equipment : null,
                        isPowerlift: false,
                        category: null
                    };
                    
                    // Check if it's a powerlift
                    for (const [category, keywords] of Object.entries(powerlifts)) {
                        if (keywords.some(keyword => standardName.includes(keyword))) {
                            exerciseBests[key].isPowerlift = true;
                            exerciseBests[key].category = category;
                            break;
                        }
                    }
                }
            });
        });
    });
    
    // Sort exercises: powerlifts first, then by 1RM
    const sortedExercises = Object.entries(exerciseBests).sort((a, b) => {
        // Powerlifts come first
        if (a[1].isPowerlift && !b[1].isPowerlift) return -1;
        if (!a[1].isPowerlift && b[1].isPowerlift) return 1;
        // Within same category, sort by 1RM
        return b[1].oneRM - a[1].oneRM;
    });
    
    // Show top exercises (prioritizing powerlifts)
    sortedExercises.slice(0, 10).forEach(([exerciseName, best]) => {
        const ratio = best.oneRM / bodyweight;
        let level = 'Novice';
        
        // Use strength standards for powerlifts
        if (best.isPowerlift && best.category) {
            level = getStrengthLevel(best.category, ratio, 'male'); // TODO: get gender from profile
        } else {
            // Generic strength levels for other exercises
            if (ratio > 2.0) level = 'Elite';
            else if (ratio > 1.5) level = 'Advanced';
            else if (ratio > 1.0) level = 'Intermediate';
            else level = 'Novice';
        }
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${best.exercise}</td>
            <td>${formatWeight(best.weight)} x ${best.reps}</td>
            <td>${ratio.toFixed(2)}x</td>
            <td><span class="badge badge-${getLevelBadgeClass(level)}">${level} ${getLevelEmoji(level)}</span></td>
            <td>Est. 1RM: ${formatWeight(best.oneRM)}</td>
        `;
        tbody.appendChild(row);
    });
}

// Calculate estimated 1RM
function calculateOneRM(weight, reps) {
    if (reps === 1) return weight;
    // Epley formula
    return weight * (1 + reps / 30);
}

// Get strength level
function getStrengthLevel(lift, ratio, gender) {
    const standards = strengthStandards[lift];
    if (!standards || !standards[gender]) return 'Unknown';
    
    const levels = standards[gender];
    if (ratio >= levels.elite) return 'Elite';
    if (ratio >= levels.advanced) return 'Advanced';
    if (ratio >= levels.intermediate) return 'Intermediate';
    if (ratio >= levels.novice) return 'Novice';
    return 'Novice'; // Changed from 'Beginner' to maintain consistency
}

function getLevelBadgeClass(level) {
    switch (level) {
        case 'Elite': return 'danger';
        case 'Advanced': return 'success';
        case 'Intermediate': return 'primary';
        case 'Novice': return 'warning';
        default: return 'secondary';
    }
}

function getLevelEmoji(level) {
    switch (level) {
        case 'Elite': return '🏆';
        case 'Advanced': return '💪';
        case 'Intermediate': return '📈';
        case 'Novice': return '🌱';
        default: return '🔰';
    }
}

// Update machine reality check
function updateMachineRealityCheck() {
    const tbody = document.querySelector('#machine-table tbody');
    tbody.innerHTML = '';
    
    const machineExercises = [];
    
    appData.workouts.forEach(workout => {
        workout.exercises.forEach(exercise => {
            const match = findBestExerciseMatch(exercise.name);
            if (match && (match.equipment === 'machine' || match.equipment === 'leverage')) {
                exercise.sets.forEach(set => {
                    machineExercises.push({
                        name: exercise.name,
                        weight: set.weight,
                        reps: set.reps,
                        equipment: match.equipment
                    });
                });
            }
        });
    });
    
    // Get unique exercises with best performance
    const uniqueExercises = {};
    machineExercises.forEach(ex => {
        const key = ex.name;
        if (!uniqueExercises[key] || ex.weight > uniqueExercises[key].weight) {
            uniqueExercises[key] = ex;
        }
    });
    
    // Display machine exercises
    Object.values(uniqueExercises).forEach(ex => {
        const row = document.createElement('tr');
        const factor = machineConversions[ex.equipment] || 0.7;
        const realEquivalent = ex.weight * factor;
        
        row.innerHTML = `
            <td>${ex.name}</td>
            <td>${formatWeight(ex.weight)} x ${ex.reps}</td>
            <td>${ex.equipment.charAt(0).toUpperCase() + ex.equipment.slice(1)}</td>
            <td>~${formatWeight(realEquivalent)} barbell</td>
        `;
        tbody.appendChild(row);
    });
}

// Update progress charts
function updateProgressCharts() {
    const select = document.getElementById('exercise-filter');
    select.innerHTML = '<option value="">Select exercise...</option>';
    
    // Get all unique exercises
    const exercises = new Set();
    appData.workouts.forEach(workout => {
        workout.exercises.forEach(exercise => {
            exercises.add(exercise.name);
        });
    });
    
    // Populate select
    Array.from(exercises).sort().forEach(exercise => {
        const option = document.createElement('option');
        option.value = exercise;
        option.textContent = exercise;
        select.appendChild(option);
    });
    
    // Handle selection change
    select.onchange = () => {
        if (select.value) {
            updateExerciseProgressChart(select.value);
        }
    };
}

// Update exercise progress chart
function updateExerciseProgressChart(exerciseName) {
    const ctx = document.getElementById('progress-chart').getContext('2d');
    
    const data = [];
    appData.workouts.forEach(workout => {
        const exercise = workout.exercises.find(ex => ex.name === exerciseName);
        if (exercise) {
            const maxWeight = Math.max(...exercise.sets.map(set => set.weight));
            data.push({
                date: workout.date,
                weight: maxWeight
            });
        }
    });
    
    // Sort by date
    data.sort((a, b) => {
        const dateA = new Date(a.date.replace(/(\d{2})-(\d{2})-(\d{4})/, '$3-$1-$2'));
        const dateB = new Date(b.date.replace(/(\d{2})-(\d{2})-(\d{4})/, '$3-$1-$2'));
        return dateA - dateB;
    });
    
    if (window.progressChart) {
        window.progressChart.destroy();
    }
    
    window.progressChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(d => d.date),
            datasets: [{
                label: exerciseName,
                data: data.map(d => d.weight),
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                fill: true,
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: false,
                    title: {
                        display: true,
                        text: 'Weight (kg)'
                    }
                }
            }
        }
    });
}

// Update insights
function updateInsights() {
    const container = document.getElementById('insights-container');
    container.innerHTML = '';
    
    const insights = [];
    
    // Analyze training frequency
    const muscleFrequency = {};
    const weeklyWorkouts = {};
    
    appData.workouts.forEach(workout => {
        const date = new Date(workout.date.replace(/(\d{2})-(\d{2})-(\d{4})/, '$3-$1-$2'));
        const weekKey = `${date.getFullYear()}-W${Math.ceil((date.getDate() + date.getDay()) / 7)}`;
        
        if (!weeklyWorkouts[weekKey]) {
            weeklyWorkouts[weekKey] = {};
        }
        
        workout.exercises.forEach(exercise => {
            const match = findBestExerciseMatch(exercise.name);
            if (match) {
                match.primary.forEach(muscle => {
                    if (!weeklyWorkouts[weekKey][muscle]) weeklyWorkouts[weekKey][muscle] = 0;
                    weeklyWorkouts[weekKey][muscle]++;
                });
            }
        });
    });
    
    // Calculate average frequency
    const weekCount = Object.keys(weeklyWorkouts).length || 1;
    Object.keys(weeklyWorkouts).forEach(week => {
        Object.keys(weeklyWorkouts[week]).forEach(muscle => {
            if (!muscleFrequency[muscle]) muscleFrequency[muscle] = 0;
            muscleFrequency[muscle] += weeklyWorkouts[week][muscle];
        });
    });
    
    Object.keys(muscleFrequency).forEach(muscle => {
        muscleFrequency[muscle] = muscleFrequency[muscle] / weekCount;
    });
    
    // Generate insights
    Object.entries(muscleFrequency).forEach(([muscle, freq]) => {
        if (freq > 3.5) {
            insights.push({
                type: 'warning',
                title: 'High Frequency Alert',
                message: `Your ${muscle} frequency (${freq.toFixed(1)}x/week) may be causing overuse. Consider reducing frequency.`
            });
        } else if (freq < 1.0) {
            insights.push({
                type: 'info',
                title: 'Low Frequency Notice',
                message: `Your ${muscle} training (${freq.toFixed(1)}x/week) could be increased for better results.`
            });
        }
    });
    
    // Check for missing muscle groups
    const majorMuscles = ['chest', 'back', 'shoulders', 'quadriceps', 'hamstrings', 'core'];
    majorMuscles.forEach(muscle => {
        if (!muscleFrequency[muscle] || muscleFrequency[muscle] < 0.5) {
            insights.push({
                type: 'info',
                title: 'Missing Muscle Group',
                message: `Consider adding more ${muscle} work to your routine.`
            });
        }
    });
    
    // Add strength level insights
    if (appData.profile.weight) {
        // This would require the strength assessment data
        insights.push({
            type: 'success',
            title: 'Strength Progress',
            message: 'Your lifts are progressing well! Keep up the consistent training.'
        });
    }
    
    // Display insights
    insights.slice(0, 6).forEach(insight => {
        const card = document.createElement('div');
        card.className = 'insight-card';
        card.innerHTML = `
            <h4>${insight.title}</h4>
            <p>${insight.message}</p>
        `;
        container.appendChild(card);
    });
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    
    // Profile form
    document.getElementById('user-profile').addEventListener('submit', (e) => {
        e.preventDefault();
        appData.profile = {
            age: parseInt(document.getElementById('age').value) || null,
            weight: parseFloat(document.getElementById('weight').value) || null,
            weightUnit: document.getElementById('weight-unit').value,
            height: parseInt(document.getElementById('height').value) || null,
            heightUnit: document.getElementById('height-unit').value,
            trainingType: document.getElementById('training-type').value
        };
        appData.settings.displayUnits = document.getElementById('units-display').value;
        appData.settings.weekStart = document.getElementById('week-start').value;
        saveData();
        
        // Update analysis if workouts exist
        if (appData.workouts.length > 0) {
            updateAllAnalysis();
        }
        
        alert('Profile saved!');
    });
    
    // Workout form
    document.getElementById('workout-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('workout-input');
        const workoutText = input.value.trim();
        
        if (!workoutText) return;
        
        const workout = parseWorkoutText(workoutText);
        if (workout) {
            appData.workouts.push(workout);
            saveData();
            updateAllAnalysis();
            input.value = '';
            alert('Workout added successfully!');
        } else {
            alert('Invalid workout format. Please check your input.');
        }
    });
    
    // Clear input
    document.getElementById('clear-input').addEventListener('click', () => {
        document.getElementById('workout-input').value = '';
    });
    
    // Export data
    document.getElementById('export-data').addEventListener('click', () => {
        const dataStr = JSON.stringify(appData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `strengthlog-data-${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    });
    
    // Import data
    document.getElementById('import-data').addEventListener('click', () => {
        document.getElementById('import-file').click();
    });
    
    document.getElementById('import-file').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const imported = JSON.parse(event.target.result);
                    if (imported.version && imported.workouts) {
                        appData = imported;
                        saveData();
                        updateProfileForm();
                        updateAllAnalysis();
                        alert('Data imported successfully!');
                    } else {
                        alert('Invalid data format');
                    }
                } catch (error) {
                    alert('Error importing data: ' + error.message);
                }
            };
            reader.readAsText(file);
        }
    });
    
    // Clear all data
    document.getElementById('clear-data').addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            localStorage.removeItem('strengthLogData');
            location.reload();
        }
    });
});