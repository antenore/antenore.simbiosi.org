/*
 * Exercise Database Application
 * 
 * This script handles the loading, filtering, and display of exercise data.
 * It includes functionality for:
 * - Loading exercise data from multiple JSON sources
 * - Filtering exercises by category, name, muscles, equipment, and difficulty
 * - Displaying exercise details in a modal
 * - Calculating strength levels based on bodyweight ratios
 */

/* Global variables */
let allExercises = [];
let filteredExercises = [];
let allMuscles = new Set();
let allEquipment = new Set();
let allDifficulties = new Set();
let allCategories = new Set();
let exerciseCategories = {}; // Stores exercises by category
let loadingProgress = { loaded: 0, total: 0 };
let isInitialized = false;

/* Exercise data sources */
const exerciseSources = [
    { path: '/assets/data/compound-lifts-data.json', displayName: 'Compound Lifts', categoryId: 'compound' },
    // Add more sources as needed
    // { path: '/assets/data/isolation-exercises.json', displayName: 'Isolation Exercises', categoryId: 'isolation' },
    // { path: '/assets/data/bodyweight-exercises.json', displayName: 'Bodyweight Exercises', categoryId: 'bodyweight' },
];

/* DOM Elements */
const searchInput = document.getElementById('search-input');
const muscleFilters = document.getElementById('muscle-filters');
const equipmentFilters = document.getElementById('equipment-filters');
const difficultyFilters = document.getElementById('difficulty-filters');
const categoryFilters = document.getElementById('category-filters');
const applyFiltersButton = document.getElementById('apply-filters');
const clearFiltersButton = document.getElementById('clear-filters');
const resultsCount = document.getElementById('results-count');
const exerciseGrid = document.getElementById('exercise-grid');
const exerciseModal = document.getElementById('exercise-modal');
const closeModal = document.getElementById('close-modal');
const modalContent = document.getElementById('modal-content-container');
const loader = document.getElementById('loading');
const loadingStatus = document.getElementById('loading-status');

/* Initialize the application */
document.addEventListener('DOMContentLoaded', function() {
    initializeExerciseDatabase();
    setupEventListeners();
});

/* Initialize the exercise database with progressive loading */
function initializeExerciseDatabase() {
    /* Show loading indicators */
    loader.style.display = 'block';
    loadingStatus.textContent = 'Loading exercise data...';
    
    /* Start loading exercise data */
    loadExerciseData();
}

/* Load exercise data from JSON with caching */
function loadExerciseData() {
    /* 
     * In a production environment, you would fetch this data from a server
     * For demonstration purposes, the data is included in separate JSON files
     */
    loadingProgress.total = exerciseSources.length;
    loadingProgress.loaded = 0;
    
    /* Try to load from cache first */
    const cachedData = loadFromCache();
    if (cachedData) {
        processAllCachedData(cachedData);
        return;
    }
    
    /* Load each source file */
    const loadPromises = exerciseSources.map(source => {
        return fetchExerciseFile(source);
    });
    
    /* Process results as they come in */
    Promise.allSettled(loadPromises).then(() => {
        /* Save to cache when all loading attempts are complete */
        if (allExercises.length > 0) {
            saveToCache();
        }
    });
}

/* Fetch a single exercise file */
function fetchExerciseFile(source) {
    return fetch(source.path)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Failed to load ${source.displayName}`);
            }
            return response.json();
        })
        .then(data => {
            /* Process the data */
            processExerciseData(data, source.categoryId);
            loadingProgress.loaded++;
            updateLoadingStatus();
            return { success: true, source };
        })
        .catch(error => {
            console.error(`Error loading ${source.displayName}:`, error);
            loadingProgress.loaded++;
            updateLoadingStatus();
            
            /* Show error for this source but continue with others */
            const errorMessage = document.createElement('div');
            errorMessage.className = 'loading-error';
            errorMessage.textContent = `Failed to load ${source.displayName}. ${error.message}`;
            resultsCount.parentNode.insertBefore(errorMessage, resultsCount.nextSibling);
            
            return { success: false, source, error };
        });
}

/* Save data to local storage cache */
function saveToCache() {
    try {
        const cacheData = {
            timestamp: Date.now(),
            exercises: allExercises,
            categories: Object.fromEntries(allCategories.entries()),
            muscles: Object.fromEntries(allMuscles.entries()),
            equipment: Object.fromEntries(allEquipment.entries()),
            difficulties: Object.fromEntries(allDifficulties.entries()),
        };
        localStorage.setItem('exerciseDbCache', JSON.stringify(cacheData));
    } catch (error) {
        console.error('Error saving to cache:', error);
    }
}

/* Load data from local storage cache */
function loadFromCache() {
    try {
        const cacheData = localStorage.getItem('exerciseDbCache');
        if (!cacheData) return null;
        
        const parsedData = JSON.parse(cacheData);
        
        /* Check if cache is fresh (less than 24 hours old) */
        const cacheAge = Date.now() - parsedData.timestamp;
        const cacheMaxAge = 24 * 60 * 60 * 1000; /* 24 hours */
        
        if (cacheAge > cacheMaxAge) {
            /* Cache is stale, clear it */
            localStorage.removeItem('exerciseDbCache');
            return null;
        }
        
        return parsedData;
    } catch (error) {
        console.error('Error loading from cache:', error);
        return null;
    }
}

/* Process all cached data */
function processAllCachedData(cachedData) {
    /* Restore exercises */
    allExercises = cachedData.exercises;
    
    /* Restore filter sets */
    allCategories = new Set(Object.values(cachedData.categories));
    allMuscles = new Set(Object.values(cachedData.muscles));
    allEquipment = new Set(Object.values(cachedData.equipment));
    allDifficulties = new Set(Object.values(cachedData.difficulties));
    
    /* Rebuild category mapping */
    exerciseCategories = {};
    allExercises.forEach(exercise => {
        if (!exerciseCategories[exercise.categoryId]) {
            exerciseCategories[exercise.categoryId] = [];
        }
        exerciseCategories[exercise.categoryId].push(exercise);
    });
    
    /* Update UI with cached data */
    loadingStatus.textContent = 'Loaded from cache';
    updateUI();
    
    /* Hide loader */
    loader.style.display = 'none';
}

/* Process the loaded exercise data */
function processExerciseData(data, categoryId) {
    /* Make sure allExercises is the array of exercises from the JSON */
    const exercises = data.exercises || [];
    
    /* Add category ID to each exercise */
    exercises.forEach(exercise => {
        exercise.categoryId = categoryId;
    });
    
    /* Add exercises to the category */
    if (!exerciseCategories[categoryId]) {
        exerciseCategories[categoryId] = [];
    }
    exerciseCategories[categoryId].push(...exercises);
    
    /* Add exercises to the global array */
    allExercises.push(...exercises);
    
    /* Extract unique values for filters */
    exercises.forEach(exercise => {
        /* Add equipment (can be a string, not an array) */
        if (exercise.equipment) {
            allEquipment.add(exercise.equipment);
        }
        
        /* Add difficulty */
        if (exercise.difficulty) {
            allDifficulties.add(exercise.difficulty);
        }
        
        /* Add muscles (these are objects with a name property) */
        if (exercise.muscles && Array.isArray(exercise.muscles)) {
            exercise.muscles.forEach(muscle => {
                if (muscle && muscle.name) {
                    allMuscles.add(muscle.name);
                }
            });
        }
        
        /* Add category */
        allCategories.add(categoryId);
    });
    
    /* Update UI after each file is loaded */
    updateUI();
}

/* Populate the filter options based on available data */
function populateFilterOptions() {
    /* Sort the sets alphabetically */
    const sortedMuscles = Array.from(allMuscles).sort();
    const sortedEquipment = Array.from(allEquipment).sort();
    const sortedDifficulties = Array.from(allDifficulties).sort();
    const sortedCategories = Array.from(allCategories).sort();
    
    populateCheckboxList(muscleFilters, sortedMuscles, 'muscle');
    populateCheckboxList(equipmentFilters, sortedEquipment, 'equipment');
    populateCheckboxList(difficultyFilters, sortedDifficulties, 'difficulty');
    populateCheckboxList(categoryFilters, sortedCategories, 'category');
}

/* Helper function to populate a checkbox list */
function populateCheckboxList(element, items, prefix) {
    element.innerHTML = '';
    
    items.forEach(item => {
        const li = document.createElement('li');
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `${prefix}-${item.replace(/\s+/g, '-').toLowerCase()}`;
        checkbox.value = item;
        
        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = item;
        
        li.appendChild(checkbox);
        li.appendChild(label);
        element.appendChild(li);
    });
}

/* Set up event listeners */
function setupEventListeners() {
    /* Search input with debounce */
    searchInput.addEventListener('input', debounce(() => {
        applyFilters();
    }, 300));
    
    /* Apply filters button */
    applyFiltersButton.addEventListener('click', () => {
        applyFilters();
    });
    
    /* Clear filters button */
    clearFiltersButton.addEventListener('click', () => {
        clearFilters();
    });
    
    /* Close modal */
    closeModal.addEventListener('click', () => {
        exerciseModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });
    
    /* Close modal when clicking outside */
    window.addEventListener('click', (event) => {
        if (event.target === exerciseModal) {
            exerciseModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
}

/* Debounce function to limit how often a function can be called */
function debounce(func, wait) {
    let timeout;
    
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/* Apply selected filters */
function applyFilters() {
    /* Show loader */
    loader.style.display = 'block';
    exerciseGrid.innerHTML = '';
    
    /* Get filter values */
    const searchText = searchInput.value.toLowerCase();
    const selectedMuscles = getCheckedValues(muscleFilters);
    const selectedEquipment = getCheckedValues(equipmentFilters);
    const selectedDifficulties = getCheckedValues(difficultyFilters);
    const selectedCategories = getCheckedValues(categoryFilters);
    
    /* Filter exercises */
    filteredExercises = allExercises.filter(exercise => {
        /* Filter by search text */
        const matchesSearch = searchText === '' || 
            exercise.name.toLowerCase().includes(searchText) || 
            (exercise.description && exercise.description.toLowerCase().includes(searchText));
        
        /* Filter by muscles - muscles are objects with a name property */
        let matchesMuscles = true;
        if (selectedMuscles.length > 0 && exercise.muscles) {
            const exerciseMuscles = exercise.muscles.map(m => m.name);
            matchesMuscles = selectedMuscles.some(muscle => 
                exerciseMuscles.includes(muscle)
            );
        }
        
        /* Filter by equipment - equipment is a string */
        const matchesEquipment = selectedEquipment.length === 0 || 
            (exercise.equipment && selectedEquipment.includes(exercise.equipment));
        
        /* Filter by difficulty */
        const matchesDifficulty = selectedDifficulties.length === 0 || 
            (exercise.difficulty && selectedDifficulties.includes(exercise.difficulty));
        
        /* Filter by category */
        const matchesCategory = selectedCategories.length === 0 || 
            (exercise.categoryId && selectedCategories.includes(exercise.categoryId));
        
        return matchesSearch && matchesMuscles && matchesEquipment && matchesDifficulty && matchesCategory;
    });
    
    /* Update results count */
    resultsCount.textContent = `Showing ${filteredExercises.length} of ${allExercises.length} exercises`;
    
    /* Display filtered exercises */
    displayExercises();
    
    /* Hide loader */
    loader.style.display = 'none';
}

/* Get checked values from a checkbox list */
function getCheckedValues(element) {
    const checkboxes = element.querySelectorAll('input[type="checkbox"]:checked');
    const values = [];
    
    checkboxes.forEach(checkbox => {
        values.push(checkbox.value);
    });
    
    return values;
}

/* Clear all filters */
function clearFilters() {
    /* Clear search input */
    searchInput.value = '';
    
    /* Uncheck all checkboxes */
    const checkboxes = document.querySelectorAll('.checkbox-list input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
    
    /* Apply filters (show all) */
    applyFilters();
}

/* Display exercises in the grid */
function displayExercises() {
    exerciseGrid.innerHTML = '';
    
    if (filteredExercises.length === 0) {
        const noResults = document.createElement('div');
        noResults.className = 'no-results';
        noResults.textContent = 'No exercises match your filters. Try adjusting your search criteria.';
        exerciseGrid.appendChild(noResults);
        return;
    }
    
    filteredExercises.forEach(exercise => {
        const card = createExerciseCard(exercise);
        exerciseGrid.appendChild(card);
    });
}

/* Create an exercise card element */
function createExerciseCard(exercise) {
    const card = document.createElement('div');
    card.className = 'exercise-card';
    card.setAttribute('data-id', exercise.id);
    
    /* Card header */
    const header = document.createElement('div');
    header.className = 'exercise-card-header';
    
    const title = document.createElement('h3');
    title.textContent = exercise.name;
    header.appendChild(title);
    
    /* Card body */
    const body = document.createElement('div');
    body.className = 'exercise-card-body';
    
    /* Difficulty */
    if (exercise.difficulty) {
        const difficulty = document.createElement('p');
        difficulty.innerHTML = `<strong>Difficulty:</strong> ${exercise.difficulty}`;
        body.appendChild(difficulty);
    }
    
    /* Primary muscles */
    if (exercise.muscles && exercise.muscles.length > 0) {
        const musclesContainer = document.createElement('div');
        musclesContainer.className = 'muscles-container';
        
        const musclesLabel = document.createElement('p');
        musclesLabel.innerHTML = '<strong>Muscles:</strong>';
        musclesContainer.appendChild(musclesLabel);
        
        const musclesList = document.createElement('div');
        musclesList.className = 'tags-container';
        
        exercise.muscles.forEach(muscle => {
            const tag = document.createElement('span');
            tag.className = 'tag';
            tag.textContent = muscle.name;
            musclesList.appendChild(tag);
        });
        
        musclesContainer.appendChild(musclesList);
        body.appendChild(musclesContainer);
    }
    
    /* Equipment */
    if (exercise.equipment) {
        const equipmentContainer = document.createElement('div');
        equipmentContainer.className = 'equipment-container';
        
        const equipmentLabel = document.createElement('p');
        equipmentLabel.innerHTML = '<strong>Equipment:</strong>';
        equipmentContainer.appendChild(equipmentLabel);
        
        const equipmentList = document.createElement('div');
        equipmentList.className = 'tags-container';
        
        const tag = document.createElement('span');
        tag.className = 'tag';
        tag.textContent = exercise.equipment;
        equipmentList.appendChild(tag);
        
        equipmentContainer.appendChild(equipmentList);
        body.appendChild(equipmentContainer);
    }
    
    /* Add click event to show details */
    card.addEventListener('click', () => {
        showExerciseDetails(exercise);
    });
    
    /* Assemble card */
    card.appendChild(header);
    card.appendChild(body);
    
    return card;
}

/* Show exercise details in modal */
function showExerciseDetails(exercise) {
    /* Clear previous content */
    modalContent.innerHTML = '';
    
    /* Create modal header */
    const header = document.createElement('div');
    header.className = 'modal-header';
    
    const title = document.createElement('h2');
    title.textContent = exercise.name;
    header.appendChild(title);
    
    modalContent.appendChild(header);
    
    /* Create description section */
    if (exercise.description) {
        const descriptionSection = document.createElement('div');
        descriptionSection.className = 'modal-section';
        
        const descriptionTitle = document.createElement('h3');
        descriptionTitle.textContent = 'Description';
        descriptionSection.appendChild(descriptionTitle);
        
        const description = document.createElement('p');
        description.textContent = exercise.description;
        descriptionSection.appendChild(description);
        
        modalContent.appendChild(descriptionSection);
    }
    
    /* Create muscles section */
    if (exercise.muscles && exercise.muscles.length > 0) {
        const musclesSection = document.createElement('div');
        musclesSection.className = 'modal-section';
        
        const musclesTitle = document.createElement('h3');
        musclesTitle.textContent = 'Target Muscles';
        musclesSection.appendChild(musclesTitle);
        
        const musclesGrid = document.createElement('div');
        musclesGrid.className = 'modal-grid';
        
        exercise.muscles.forEach(muscle => {
            const muscleItem = document.createElement('div');
            muscleItem.className = 'modal-grid-item';
            muscleItem.textContent = muscle.name;
            musclesGrid.appendChild(muscleItem);
        });
        
        musclesSection.appendChild(musclesGrid);
        modalContent.appendChild(musclesSection);
    }
    
    /* Create equipment section */
    if (exercise.equipment) {
        const equipmentSection = document.createElement('div');
        equipmentSection.className = 'modal-section';
        
        const equipmentTitle = document.createElement('h3');
        equipmentTitle.textContent = 'Required Equipment';
        equipmentSection.appendChild(equipmentTitle);
        
        const equipmentGrid = document.createElement('div');
        equipmentGrid.className = 'modal-grid';
        
        const equipItem = document.createElement('div');
        equipItem.className = 'modal-grid-item';
        equipItem.textContent = exercise.equipment;
        equipmentGrid.appendChild(equipItem);
        
        equipmentSection.appendChild(equipmentGrid);
        modalContent.appendChild(equipmentSection);
    }
    
    /* Create instructions section */
    if (exercise.instructions) {
        const instructionsSection = document.createElement('div');
        instructionsSection.className = 'modal-section';
        
        const instructionsTitle = document.createElement('h3');
        instructionsTitle.textContent = 'Instructions';
        instructionsSection.appendChild(instructionsTitle);
        
        const instructionsList = document.createElement('ol');
        
        /* Handle both string and array formats for instructions */
        if (Array.isArray(exercise.instructions)) {
            /* If instructions is an array, iterate through it */
            exercise.instructions.forEach(instruction => {
                const instructionItem = document.createElement('li');
                instructionItem.textContent = instruction;
                instructionsList.appendChild(instructionItem);
            });
        } else if (typeof exercise.instructions === 'string') {
            /* If instructions is a string, split by newline or numbered items */
            const instructionsText = exercise.instructions;
            
            /* Check if the instructions are already numbered (e.g., "1. Step one\n2. Step two") */
            if (instructionsText.match(/^\d+\.\s/m)) {
                /* Split by newline and create list items */
                const instructionItems = instructionsText.split('\n').filter(item => item.trim() !== '');
                
                instructionItems.forEach(item => {
                    const instructionItem = document.createElement('li');
                    /* Remove the numbering (e.g., "1. ") from the beginning */
                    instructionItem.textContent = item.replace(/^\d+\.\s/, '');
                    instructionsList.appendChild(instructionItem);
                });
            } else {
                /* If not numbered, just create a single list item */
                const instructionItem = document.createElement('li');
                instructionItem.textContent = instructionsText;
                instructionsList.appendChild(instructionItem);
            }
        }
        
        instructionsSection.appendChild(instructionsList);
        modalContent.appendChild(instructionsSection);
    }
    
    /* Create tips section */
    if (exercise.tips) {
        const tipsSection = document.createElement('div');
        tipsSection.className = 'modal-section';
        
        const tipsTitle = document.createElement('h3');
        tipsTitle.textContent = 'Tips';
        tipsSection.appendChild(tipsTitle);
        
        const tipsList = document.createElement('ul');
        
        /* Handle both string and array formats for tips */
        if (Array.isArray(exercise.tips)) {
            /* If tips is an array, iterate through it */
            exercise.tips.forEach(tip => {
                const tipItem = document.createElement('li');
                tipItem.textContent = tip;
                tipsList.appendChild(tipItem);
            });
        } else if (typeof exercise.tips === 'string') {
            /* If tips is a string, split by newline */
            const tipsText = exercise.tips;
            
            /* Split by newline and create list items */
            const tipItems = tipsText.split('\n').filter(item => item.trim() !== '');
            
            if (tipItems.length > 0) {
                tipItems.forEach(item => {
                    const tipItem = document.createElement('li');
                    /* Remove bullet points if they exist */
                    tipItem.textContent = item.replace(/^[-•*]\s/, '');
                    tipsList.appendChild(tipItem);
                });
            } else {
                /* If no newlines, just create a single list item */
                const tipItem = document.createElement('li');
                tipItem.textContent = tipsText;
                tipsList.appendChild(tipItem);
            }
        }
        
        tipsSection.appendChild(tipsList);
        modalContent.appendChild(tipsSection);
    }
    
    /* Create standards section if available */
    if (exercise.standards) {
        const standardsSection = document.createElement('div');
        standardsSection.className = 'modal-section';
        
        const standardsTitle = document.createElement('h3');
        standardsTitle.textContent = 'Strength Standards';
        standardsSection.appendChild(standardsTitle);
        
        const standardsDescription = document.createElement('p');
        standardsDescription.textContent = 'These standards represent approximate strength levels for different training experience levels. Standards are shown as percentages of bodyweight.';
        standardsSection.appendChild(standardsDescription);
        
        /* Create standards table */
        const table = document.createElement('table');
        table.className = 'standards-table';
        
        /* Table header */
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        
        const levelHeader = document.createElement('th');
        levelHeader.textContent = 'Level';
        headerRow.appendChild(levelHeader);
        
        if (exercise.standards.male) {
            const maleHeader = document.createElement('th');
            maleHeader.textContent = 'Male (% of BW)';
            headerRow.appendChild(maleHeader);
        }
        
        if (exercise.standards.female) {
            const femaleHeader = document.createElement('th');
            femaleHeader.textContent = 'Female (% of BW)';
            headerRow.appendChild(femaleHeader);
        }
        
        thead.appendChild(headerRow);
        table.appendChild(thead);
        
        /* Table body */
        const tbody = document.createElement('tbody');
        
        const levels = ['Beginner', 'Novice', 'Intermediate', 'Advanced', 'Elite'];
        
        levels.forEach(level => {
            const levelKey = level.toLowerCase();
            
            /* Skip if no data for this level */
            if ((!exercise.standards.male || !exercise.standards.male[levelKey]) && 
                (!exercise.standards.female || !exercise.standards.female[levelKey])) {
                return;
            }
            
            const row = document.createElement('tr');
            
            const levelCell = document.createElement('td');
            levelCell.textContent = level;
            row.appendChild(levelCell);
            
            if (exercise.standards.male) {
                const maleCell = document.createElement('td');
                maleCell.textContent = exercise.standards.male[levelKey] ? 
                    `${exercise.standards.male[levelKey]}×` : 'N/A';
                row.appendChild(maleCell);
            }
            
            if (exercise.standards.female) {
                const femaleCell = document.createElement('td');
                femaleCell.textContent = exercise.standards.female[levelKey] ? 
                    `${exercise.standards.female[levelKey]}×` : 'N/A';
                row.appendChild(femaleCell);
            }
            
            tbody.appendChild(row);
        });
        
        table.appendChild(tbody);
        standardsSection.appendChild(table);
        
        /* Add calculator section */
        const calculatorSection = document.createElement('div');
        calculatorSection.className = 'calculator-section';
        
        const calculatorTitle = document.createElement('h4');
        calculatorTitle.textContent = 'Calculate Your Target Weight';
        calculatorSection.appendChild(calculatorTitle);
        
        const calculatorDescription = document.createElement('p');
        calculatorDescription.textContent = 'Enter your bodyweight and select your gender and target level to calculate the weight you should aim for.';
        calculatorSection.appendChild(calculatorDescription);
        
        /* Create calculator form */
        const calculatorForm = document.createElement('div');
        calculatorForm.className = 'calculator-form';
        
        /* Bodyweight input */
        const bodyweightGroup = document.createElement('div');
        bodyweightGroup.className = 'form-group';
        
        const bodyweightLabel = document.createElement('label');
        bodyweightLabel.htmlFor = 'bodyweight';
        bodyweightLabel.textContent = 'Your Bodyweight (kg)';
        bodyweightGroup.appendChild(bodyweightLabel);
        
        const bodyweightInput = document.createElement('input');
        bodyweightInput.type = 'number';
        bodyweightInput.id = 'bodyweight';
        bodyweightInput.min = '30';
        bodyweightInput.max = '200';
        bodyweightInput.step = '0.1';
        bodyweightInput.placeholder = 'Enter your bodyweight';
        bodyweightGroup.appendChild(bodyweightInput);
        
        calculatorForm.appendChild(bodyweightGroup);
        
        /* Gender select */
        const genderGroup = document.createElement('div');
        genderGroup.className = 'form-group';
        
        const genderLabel = document.createElement('label');
        genderLabel.htmlFor = 'gender';
        genderLabel.textContent = 'Gender';
        genderGroup.appendChild(genderLabel);
        
        const genderSelect = document.createElement('select');
        genderSelect.id = 'gender';
        
        const maleOption = document.createElement('option');
        maleOption.value = 'male';
        maleOption.textContent = 'Male';
        genderSelect.appendChild(maleOption);
        
        const femaleOption = document.createElement('option');
        femaleOption.value = 'female';
        femaleOption.textContent = 'Female';
        genderSelect.appendChild(femaleOption);
        
        genderGroup.appendChild(genderSelect);
        calculatorForm.appendChild(genderGroup);
        
        /* Level select */
        const levelGroup = document.createElement('div');
        levelGroup.className = 'form-group';
        
        const levelLabel = document.createElement('label');
        levelLabel.htmlFor = 'level';
        levelLabel.textContent = 'Target Level';
        levelGroup.appendChild(levelLabel);
        
        const levelSelect = document.createElement('select');
        levelSelect.id = 'level';
        
        levels.forEach(level => {
            const levelKey = level.toLowerCase();
            const option = document.createElement('option');
            option.value = levelKey;
            option.textContent = level;
            levelSelect.appendChild(option);
        });
        
        levelGroup.appendChild(levelSelect);
        calculatorForm.appendChild(levelGroup);
        
        /* Calculate button */
        const calculateButton = document.createElement('button');
        calculateButton.id = 'calculate-button';
        calculateButton.className = 'button primary-button';
        calculateButton.textContent = 'Calculate';
        calculatorForm.appendChild(calculateButton);
        
        /* Result container */
        const resultContainer = document.createElement('div');
        resultContainer.id = 'calculator-result';
        resultContainer.className = 'calculator-result';
        resultContainer.style.display = 'none';
        calculatorForm.appendChild(resultContainer);
        
        /* Add event listener to calculate button */
        calculateButton.addEventListener('click', () => {
            calculateStrengthLevel(exercise);
        });
        
        calculatorSection.appendChild(calculatorForm);
        standardsSection.appendChild(calculatorSection);
        
        modalContent.appendChild(standardsSection);
    }
    
    /* Show modal */
    exerciseModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

/* Calculate strength level based on inputs */
function calculateStrengthLevel(exercise) {
    const bodyweight = parseFloat(document.getElementById('bodyweight').value);
    const gender = document.getElementById('gender').value;
    const level = document.getElementById('level').value;
    const resultContainer = document.getElementById('calculator-result');
    
    /* Validate inputs */
    if (isNaN(bodyweight) || bodyweight <= 0) {
        alert('Please enter a valid bodyweight');
        return;
    }
    
    /* Check if standards exist for the selected gender */
    if (!exercise.standards || !exercise.standards[gender] || !exercise.standards[gender][level]) {
        resultContainer.innerHTML = `<h4>Result</h4><p>No standards available for ${gender} at ${level} level for this exercise.</p>`;
        resultContainer.style.display = 'block';
        return;
    }
    
    /* Calculate target weight */
    const ratio = exercise.standards[gender][level];
    const targetWeight = (bodyweight * ratio).toFixed(1);
    
    /* Display result */
    resultContainer.innerHTML = `
        <h4>Result</h4>
        <p>For a ${bodyweight} kg ${gender} to reach the <strong>${level}</strong> level:</p>
        <p><strong>Target Weight: ${targetWeight} kg</strong></p>
        <p>This is approximately ${ratio}× your bodyweight.</p>
    `;
    
    resultContainer.style.display = 'block';
}

/* Update loading status */
function updateLoadingStatus() {
    const progress = (loadingProgress.loaded / loadingProgress.total) * 100;
    loadingStatus.textContent = `Loading... ${progress.toFixed(0)}%`;
    if (progress === 100) {
        loader.style.display = 'none';
    }
}

/* Update UI after each file is loaded */
function updateUI() {
    populateFilterOptions();
    applyFilters();
}
