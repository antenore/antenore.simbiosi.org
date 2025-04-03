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
let categories = new Set();
let muscles = new Set();
let equipment = new Set();
let difficulties = new Set();
let cacheIndicator;
let searchInput;
let categoryFilters;
let muscleFilters;
let equipmentFilters;
let difficultyFilters;
let applyFiltersButton;
let clearFiltersButton;
let resultsCount;
let loadingStatus;
let loadingIndicator;
let exerciseGrid;
let exerciseModal;
let closeModal;
let modalTitle;
let modalContentContainer;

/* Exercise data sources */
const exerciseSources = [
    { id: 'compound', url: '/assets/data/compound-lifts-data.json' },
    { id: 'isolation', url: '/assets/data/isolation-exercises-data.json' },
    { id: 'bodyweight', url: '/assets/data/bodyweight-exercises-data.json' }
    // Add more sources here as needed
];

/* Initialize the application */
document.addEventListener('DOMContentLoaded', function() {
    /* Get DOM elements */
    initializeDOMReferences();
    /* Initialize database */
    initializeExerciseDatabase();
});

/* Initialize DOM references */
function initializeDOMReferences() {
    /* Search and filters */
    searchInput = document.getElementById('search-input');
    categoryFilters = document.getElementById('category-filters');
    muscleFilters = document.getElementById('muscle-filters');
    equipmentFilters = document.getElementById('equipment-filters');
    difficultyFilters = document.getElementById('difficulty-filters');
    
    /* Buttons */
    applyFiltersButton = document.getElementById('apply-filters');
    clearFiltersButton = document.getElementById('clear-filters');
    
    /* Results and loading */
    resultsCount = document.getElementById('results-count');
    loadingStatus = document.getElementById('loading-status');
    loadingIndicator = document.getElementById('loading');
    exerciseGrid = document.getElementById('exercise-grid');
    cacheIndicator = document.getElementById('cache-indicator');
    
    /* Modal */
    exerciseModal = document.getElementById('exercise-modal');
    closeModal = document.getElementById('close-modal');
    modalTitle = document.getElementById('modal-title');
    modalContentContainer = document.getElementById('modal-content-container');
}

/* Initialize the exercise database with progressive loading */
function initializeExerciseDatabase() {
    /* Show loading indicators */
    loadingIndicator.style.display = 'block';
    loadingStatus.textContent = 'Loading exercise data...';

    /* Check for cached data first */
    try {
        const cachedData = loadFromCache();
        if (cachedData && cachedData.exercises && Array.isArray(cachedData.exercises) && cachedData.exercises.length > 0) {
            processAllCachedData(cachedData);
            return;
        }
    } catch (error) {
        console.error('Error loading from cache:', error);
        /* Clear potentially corrupted cache */
        try {
            localStorage.removeItem('exerciseDbCache');
        } catch (e) {
            /* Ignore errors when clearing cache */
        }
    }

    /* Load each source file */
    const loadPromises = exerciseSources.map(source => {
        return fetchExerciseFile(source);
    });

    Promise.all(loadPromises).then(() => {
        /* All files loaded, update UI */
        updateUI();
        /* Cache the data for future use */
        saveToCache();
    }).catch(error => {
        console.error('Error loading exercise files:', error);
        loadingStatus.textContent = 'Error loading data. Please try again.';
        loadingIndicator.style.display = 'none';
    });
}

/* Fetch a single exercise file */
function fetchExerciseFile(source) {
    return fetch(source.url)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Failed to load ${source.id}`);
            }
            return response.json();
        })
        .then(data => {
            /* Process the data */
            processExerciseData(data, source.id);
            updateLoadingStatus();
            return { success: true, source };
        })
        .catch(error => {
            console.error(`Error loading ${source.id}:`, error);
            updateLoadingStatus();

            /* Show error for this source but continue with others */
            const errorMessage = document.createElement('div');
            errorMessage.className = 'loading-error';
            errorMessage.textContent = `Failed to load ${source.id}. ${error.message}`;
            resultsCount.parentNode.insertBefore(errorMessage, resultsCount.nextSibling);

            return { success: false, source, error };
        });
}

/* Save data to cache */
function saveToCache() {
    try {
        /* Convert Sets to Arrays for storage */
        const cacheData = {
            timestamp: Date.now(),
            exercises: allExercises,
            categories: Array.from(categories),
            muscles: Array.from(muscles),
            equipment: Array.from(equipment),
            difficulties: Array.from(difficulties)
        };

        /* Store in localStorage */
        localStorage.setItem('exerciseDbCache', JSON.stringify(cacheData));
        cacheIndicator.textContent = 'Cache updated';
        console.log('Exercise data saved to cache');
    } catch (error) {
        console.error('Error saving to cache:', error);
    }
}

/* Load data from cache */
function loadFromCache() {
    try {
        const cachedDataString = localStorage.getItem('exerciseDbCache');
        if (!cachedDataString) return null;

        const cachedData = JSON.parse(cachedDataString);
        const timestamp = cachedData.timestamp;
        const now = Date.now();
        const cacheAge = now - timestamp;
        const cacheMaxAge = 24 * 60 * 60 * 1000; // 24 hours

        if (cacheAge > cacheMaxAge) {
            console.log('Cache expired, fetching fresh data');
            return null;
        }

        return cachedData;
    } catch (error) {
        console.error('Error loading from cache:', error);
        return null;
    }
}

/* Process all cached data */
function processAllCachedData(cachedData) {
    /* Restore exercises */
    allExercises = cachedData.exercises || [];

    /* Restore filter sets */
    try {
        categories = new Set(Array.isArray(cachedData.categories) ? cachedData.categories : []);
        muscles = new Set(Array.isArray(cachedData.muscles) ? cachedData.muscles : []);
        equipment = new Set(Array.isArray(cachedData.equipment) ? cachedData.equipment : []);
        difficulties = new Set(Array.isArray(cachedData.difficulties) ? cachedData.difficulties : []);
    } catch (error) {
        console.error('Error restoring filter sets from cache:', error);
        /* Initialize empty sets if there's an error */
        categories = new Set();
        muscles = new Set();
        equipment = new Set();
        difficulties = new Set();
    }

    /* Update UI with cached data */
    updateUI();
    cacheIndicator.textContent = 'Loaded from cache';
    console.log('Data loaded from cache');
    
    /* Hide loader */
    loadingIndicator.style.display = 'none';
    loadingStatus.textContent = '';
}

/* Process exercise data from a source */
function processExerciseData(data, sourceId) {
    const exercises = data.exercises || [];
    exercises.forEach(exercise => {
        /* Handle both single category and multiple categories */
        if (exercise.categories) {
            /* New format with multiple categories */
            exercise.categories.forEach(category => categories.add(category));
        } else if (exercise.category) {
            /* Old format with single category */
            exercise.categoryId = exercise.category;
            categories.add(exercise.category);
        } else {
            /* Fallback to source ID if no category specified */
            exercise.categoryId = sourceId;
            categories.add(sourceId);
        }

        /* Process muscles */
        if (exercise.muscles && Array.isArray(exercise.muscles)) {
            exercise.muscles.forEach(muscle => {
                if (typeof muscle === 'object' && muscle.name) {
                    muscles.add(muscle.name);
                } else if (typeof muscle === 'string') {
                    muscles.add(muscle);
                }
            });
        }

        /* Process equipment */
        if (exercise.equipment) {
            if (Array.isArray(exercise.equipment)) {
                exercise.equipment.forEach(item => equipment.add(item));
            } else {
                equipment.add(exercise.equipment);
            }
        }

        /* Process difficulty */
        if (exercise.difficulty) {
            difficulties.add(exercise.difficulty);
        }
    });

    allExercises = allExercises.concat(exercises);
}

/* Apply filters to exercises */
function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCategories = getSelectedValues(categoryFilters);
    const selectedMuscles = getSelectedValues(muscleFilters);
    const selectedEquipment = getSelectedValues(equipmentFilters);
    const selectedDifficulties = getSelectedValues(difficultyFilters);

    filteredExercises = allExercises.filter(exercise => {
        /* Search term filter */
        if (searchTerm && !exercise.name.toLowerCase().includes(searchTerm) &&
            !(exercise.description && exercise.description.toLowerCase().includes(searchTerm))) {
            return false;
        }

        /* Category filter - handle both single and multiple categories */
        if (selectedCategories.length > 0) {
            if (exercise.categories) {
                /* New format with multiple categories */
                if (!exercise.categories.some(category => selectedCategories.includes(category))) {
                    return false;
                }
            } else if (exercise.category) {
                /* Old format with single category */
                if (!selectedCategories.includes(exercise.category)) {
                    return false;
                }
            } else if (exercise.categoryId) {
                /* Fallback to categoryId */
                if (!selectedCategories.includes(exercise.categoryId)) {
                    return false;
                }
            } else {
                return false;
            }
        }

        /* Muscle filter */
        if (selectedMuscles.length > 0 && exercise.muscles) {
            let muscleMatch = false;
            for (const muscle of exercise.muscles) {
                const muscleName = typeof muscle === 'object' ? muscle.name : muscle;
                if (selectedMuscles.includes(muscleName)) {
                    muscleMatch = true;
                    break;
                }
            }
            if (!muscleMatch) return false;
        }

        /* Equipment filter */
        if (selectedEquipment.length > 0) {
            if (Array.isArray(exercise.equipment)) {
                if (!exercise.equipment.some(item => selectedEquipment.includes(item))) {
                    return false;
                }
            } else if (!selectedEquipment.includes(exercise.equipment)) {
                return false;
            }
        }

        /* Difficulty filter */
        if (selectedDifficulties.length > 0 &&
            !(exercise.difficulty && selectedDifficulties.includes(exercise.difficulty))) {
            return false;
        }

        return true;
    });

    displayExercises();
}

/* Get selected values from a filter group */
function getSelectedValues(container) {
    const checkboxes = container.querySelectorAll('input[type="checkbox"]:checked');
    return Array.from(checkboxes).map(checkbox => checkbox.value);
}

/* Display filtered exercises */
function displayExercises() {
    exerciseGrid.innerHTML = '';

    if (filteredExercises.length === 0) {
        resultsCount.textContent = 'No exercises found matching your filters';
        return;
    }

    resultsCount.textContent = `Showing ${filteredExercises.length} of ${allExercises.length} exercises`;

    filteredExercises.forEach(exercise => {
        const card = createExerciseCard(exercise);
        exerciseGrid.appendChild(card);
    });
}

/* Create an exercise card */
function createExerciseCard(exercise) {
    const card = document.createElement('div');
    card.className = 'exercise-card';
    card.dataset.id = exercise.id;

    const header = document.createElement('div');
    header.className = 'exercise-card-header';

    const title = document.createElement('h3');
    title.textContent = exercise.name;
    header.appendChild(title);

    const body = document.createElement('div');
    body.className = 'exercise-card-body';

    /* Add categories */
    if (exercise.categories || exercise.category || exercise.categoryId) {
        const categoriesTitle = document.createElement('p');
        categoriesTitle.innerHTML = '<strong>Categories:</strong>';
        body.appendChild(categoriesTitle);

        const tagsContainer = document.createElement('div');
        tagsContainer.className = 'tags-container';

        if (exercise.categories && Array.isArray(exercise.categories)) {
            exercise.categories.forEach(category => {
                const tag = document.createElement('span');
                tag.className = 'tag';
                tag.textContent = category;
                tagsContainer.appendChild(tag);
            });
        } else if (exercise.category) {
            const tag = document.createElement('span');
            tag.className = 'tag';
            tag.textContent = exercise.category;
            tagsContainer.appendChild(tag);
        } else if (exercise.categoryId) {
            const tag = document.createElement('span');
            tag.className = 'tag';
            tag.textContent = exercise.categoryId;
            tagsContainer.appendChild(tag);
        }

        body.appendChild(tagsContainer);
    }

    /* Add difficulty */
    if (exercise.difficulty) {
        const difficulty = document.createElement('p');
        difficulty.innerHTML = `<strong>Difficulty:</strong> ${exercise.difficulty}`;
        body.appendChild(difficulty);
    }

    /* Add muscles */
    if (exercise.muscles && exercise.muscles.length > 0) {
        const musclesTitle = document.createElement('p');
        musclesTitle.innerHTML = '<strong>Muscles:</strong>';
        body.appendChild(musclesTitle);

        const musclesContainer = document.createElement('div');
        musclesContainer.className = 'tags-container';

        exercise.muscles.forEach(muscle => {
            const muscleName = typeof muscle === 'object' ? muscle.name : muscle;
            const activation = typeof muscle === 'object' ? muscle.activation_level : null;

            const tag = document.createElement('span');
            tag.className = 'tag';
            if (activation) {
                tag.classList.add(activation);
            }
            tag.textContent = muscleName;
            musclesContainer.appendChild(tag);
        });

        body.appendChild(musclesContainer);
    }

    /* Add equipment */
    if (exercise.equipment) {
        const equipmentTitle = document.createElement('p');
        equipmentTitle.innerHTML = '<strong>Equipment:</strong>';
        body.appendChild(equipmentTitle);

        const tagsContainer = document.createElement('div');
        tagsContainer.className = 'tags-container';

        if (Array.isArray(exercise.equipment)) {
            exercise.equipment.forEach(item => {
                const tag = document.createElement('span');
                tag.className = 'tag';
                tag.textContent = item;
                tagsContainer.appendChild(tag);
            });
        } else {
            const tag = document.createElement('span');
            tag.className = 'tag';
            tag.textContent = exercise.equipment;
            tagsContainer.appendChild(tag);
        }

        body.appendChild(tagsContainer);
    }

    card.appendChild(header);
    card.appendChild(body);

    /* Add click event to show modal */
    card.addEventListener('click', () => showExerciseDetails(exercise));

    return card;
}

/* Show exercise details in modal */
function showExerciseDetails(exercise) {
    /* Clear previous content */
    modalContentContainer.innerHTML = '';
    
    /* Set modal title */
    modalTitle.textContent = exercise.name;
    
    /* Description */
    if (exercise.description) {
        const descriptionSection = document.createElement('div');
        descriptionSection.className = 'modal-section';
        
        const descriptionTitle = document.createElement('h3');
        descriptionTitle.textContent = 'Description';
        descriptionSection.appendChild(descriptionTitle);
        
        const descriptionText = document.createElement('p');
        descriptionText.textContent = exercise.description;
        descriptionSection.appendChild(descriptionText);
        
        modalContentContainer.appendChild(descriptionSection);
    }
    
    /* Instructions */
    if (exercise.instructions) {
        const instructionsSection = document.createElement('div');
        instructionsSection.className = 'modal-section';
        
        const instructionsTitle = document.createElement('h3');
        instructionsTitle.textContent = 'Instructions';
        instructionsSection.appendChild(instructionsTitle);
        
        if (Array.isArray(exercise.instructions)) {
            const instructionsList = document.createElement('ol');
            exercise.instructions.forEach(instruction => {
                const listItem = document.createElement('li');
                listItem.textContent = instruction;
                instructionsList.appendChild(listItem);
            });
            instructionsSection.appendChild(instructionsList);
        } else {
            /* Handle string format with possible numbered instructions */
            const instructionsText = document.createElement('div');
            
            /* Check if instructions contain numbered steps */
            if (typeof exercise.instructions === 'string' && exercise.instructions.match(/^\d+\.\s/m)) {
                const instructionsList = document.createElement('ol');
                const steps = exercise.instructions.split('\n').filter(step => step.trim() !== '');
                
                steps.forEach(step => {
                    const listItem = document.createElement('li');
                    /* Remove the numbering prefix */
                    listItem.textContent = step.replace(/^\d+\.\s/, '');
                    instructionsList.appendChild(listItem);
                });
                
                instructionsText.appendChild(instructionsList);
            } else {
                instructionsText.innerHTML = exercise.instructions;
            }
            
            instructionsSection.appendChild(instructionsText);
        }
        
        modalContentContainer.appendChild(instructionsSection);
    }
    
    /* Muscles */
    if (exercise.muscles && exercise.muscles.length > 0) {
        const musclesSection = document.createElement('div');
        musclesSection.className = 'modal-section';
        
        const musclesTitle = document.createElement('h3');
        musclesTitle.textContent = 'Muscles Worked';
        musclesSection.appendChild(musclesTitle);
        
        const musclesContainer = document.createElement('div');
        musclesContainer.className = 'tags-container';
        
        /* Group muscles by activation level */
        const primaryMuscles = [];
        const secondaryMuscles = [];
        
        exercise.muscles.forEach(muscle => {
            const muscleName = typeof muscle === 'object' ? muscle.name : muscle;
            const activation = typeof muscle === 'object' ? muscle.activation_level : null;
            
            if (activation === 'primary') {
                primaryMuscles.push(muscleName);
            } else if (activation === 'secondary') {
                secondaryMuscles.push(muscleName);
            } else {
                /* If no activation level specified, treat as primary */
                primaryMuscles.push(muscleName);
            }
        });
        
        /* Add primary muscles with heading */
        if (primaryMuscles.length > 0) {
            const primaryHeading = document.createElement('p');
            primaryHeading.innerHTML = '<strong>Primary:</strong>';
            primaryHeading.className = 'muscle-heading';
            musclesSection.appendChild(primaryHeading);
            
            const primaryContainer = document.createElement('div');
            primaryContainer.className = 'tags-container';
            
            primaryMuscles.forEach(muscle => {
                const tag = document.createElement('span');
                tag.className = 'tag primary';
                tag.textContent = muscle;
                primaryContainer.appendChild(tag);
            });
            
            musclesSection.appendChild(primaryContainer);
        }
        
        /* Add secondary muscles with heading */
        if (secondaryMuscles.length > 0) {
            const secondaryHeading = document.createElement('p');
            secondaryHeading.innerHTML = '<strong>Secondary:</strong>';
            secondaryHeading.className = 'muscle-heading';
            musclesSection.appendChild(secondaryHeading);
            
            const secondaryContainer = document.createElement('div');
            secondaryContainer.className = 'tags-container';
            
            secondaryMuscles.forEach(muscle => {
                const tag = document.createElement('span');
                tag.className = 'tag secondary';
                tag.textContent = muscle;
                secondaryContainer.appendChild(tag);
            });
            
            musclesSection.appendChild(secondaryContainer);
        }
        
        modalContentContainer.appendChild(musclesSection);
    }
    
    /* Equipment */
    if (exercise.equipment) {
        const equipmentSection = document.createElement('div');
        equipmentSection.className = 'modal-section';
        
        const equipmentTitle = document.createElement('h3');
        equipmentTitle.textContent = 'Equipment';
        equipmentSection.appendChild(equipmentTitle);
        
        const equipmentContainer = document.createElement('div');
        equipmentContainer.className = 'tags-container';
        
        if (Array.isArray(exercise.equipment)) {
            exercise.equipment.forEach(item => {
                const tag = document.createElement('span');
                tag.className = 'tag';
                tag.textContent = item;
                equipmentContainer.appendChild(tag);
            });
        } else {
            const tag = document.createElement('span');
            tag.className = 'tag';
            tag.textContent = exercise.equipment;
            equipmentContainer.appendChild(tag);
        }
        
        equipmentSection.appendChild(equipmentContainer);
        modalContentContainer.appendChild(equipmentSection);
    }
    
    /* Show the modal */
    exerciseModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

/* Update loading status */
function updateLoadingStatus() {
    const progress = (allExercises.length / exerciseSources.length) * 100;
    loadingStatus.textContent = `Loading... ${progress.toFixed(0)}%`;
    if (progress >= 100) {
        loadingIndicator.style.display = 'none';
    }
}

/* Update UI */
function updateUI() {
    populateFilterOptions();
    setupEventListeners();
    applyFilters();
}

/* Populate the filter options based on available data */
function populateFilterOptions() {
    /* Sort the sets alphabetically */
    const sortedCategories = Array.from(categories).sort();
    const sortedMuscles = Array.from(muscles).sort();
    const sortedEquipment = Array.from(equipment).sort();
    const sortedDifficulties = Array.from(difficulties).sort();

    populateCheckboxList(categoryFilters, sortedCategories, 'category');
    populateCheckboxList(muscleFilters, sortedMuscles, 'muscle');
    populateCheckboxList(equipmentFilters, sortedEquipment, 'equipment');
    populateCheckboxList(difficultyFilters, sortedDifficulties, 'difficulty');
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
