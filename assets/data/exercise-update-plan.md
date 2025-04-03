# Exercise Database Update Plan

## Goals
1. Convert all exercises to use multiple categories
2. Add appropriate strength standards to all exercises
3. Ensure consistent formatting across all exercise files

## Strength Standards Categories

### Upper Body Push
- Male: beginner (0.6×), novice (0.8×), intermediate (1.0×), advanced (1.25×), elite (1.5×)
- Female: beginner (0.3×), novice (0.5×), intermediate (0.7×), advanced (0.85×), elite (1.0×)

### Upper Body Pull
- Male: beginner (0.5×), novice (0.7×), intermediate (0.9×), advanced (1.1×), elite (1.2×)
- Female: beginner (0.3×), novice (0.4×), intermediate (0.6×), advanced (0.7×), elite (0.8×)

### Lower Body
- Male: beginner (1.0×), novice (1.5×), intermediate (2.0×), advanced (2.25×), elite (2.5×)
- Female: beginner (0.7×), novice (1.0×), intermediate (1.3×), advanced (1.6×), elite (1.8×)

### Isolation - Arms
- Male: beginner (0.15×), novice (0.25×), intermediate (0.35×), advanced (0.45×), elite (0.55×)
- Female: beginner (0.1×), novice (0.15×), intermediate (0.25×), advanced (0.3×), elite (0.35×)

### Isolation - Legs
- Male: beginner (0.3×), novice (0.4×), intermediate (0.6×), advanced (0.7×), elite (0.8×)
- Female: beginner (0.2×), novice (0.3×), intermediate (0.4×), advanced (0.5×), elite (0.6×)

### Bodyweight Exercises
- Based on rep counts (varies by exercise)

## Multiplier Interpretation
- For bilateral exercises (using both limbs simultaneously, like barbell bench press or squat), the multiplier applies to the total weight.
- For unilateral exercises (using one limb at a time, like dumbbell bicep curls), the multiplier applies to the weight per limb.
  - Example: For a 100kg person, a male beginner bicep curl standard (0.15×) would be 15kg per arm.

## Exercise Categories Assignment

### Compound Lifts
- **Barbell Squat**: ["compound", "legs"]
- **Deadlift**: ["compound", "back", "legs"]
- **Bench Press**: ["compound", "chest", "push"]
- **Overhead Press**: ["compound", "shoulders", "push"]
- **Barbell Row**: ["compound", "back", "pull"]
- **Pull-Up**: ["compound", "back", "pull", "bodyweight"]
- **Dip**: ["compound", "chest", "arms", "push", "bodyweight"]
- **Barbell Lunge**: ["compound", "legs", "unilateral"]
- **Barbell Hip Thrust**: ["compound", "glutes", "legs"]
- **Front Squat**: ["compound", "legs"]

### Isolation Exercises
- **Bicep Curl**: ["isolation", "arms", "pull"]
- **Tricep Pushdown**: ["isolation", "arms", "push"]
- **Lateral Raise**: ["isolation", "shoulders"]
- **Leg Extension**: ["isolation", "legs"]
- **Leg Curl**: ["isolation", "legs"]
- **Chest Fly**: ["isolation", "chest", "push"]
- **Calf Raise**: ["isolation", "legs"]
- **Face Pull**: ["isolation", "shoulders", "back", "pull"]
- **Lat Pulldown**: ["compound", "back", "pull"]
- **Seated Row**: ["compound", "back", "pull"]

### Bodyweight Exercises
- **Push-Up**: ["bodyweight", "compound", "chest", "push"]
- **Pull-Up**: ["bodyweight", "compound", "back", "pull"]
- **Bodyweight Squat**: ["bodyweight", "compound", "legs"]
- **Lunge**: ["bodyweight", "compound", "legs", "unilateral"]
- **Plank**: ["bodyweight", "core"]
- **Mountain Climber**: ["bodyweight", "core", "cardio"]
- **Burpee**: ["bodyweight", "compound", "cardio", "legs", "chest"]
- **Dip**: ["bodyweight", "compound", "chest", "arms", "push"]
- **Glute Bridge**: ["bodyweight", "isolation", "glutes", "legs"]
- **Russian Twist**: ["bodyweight", "isolation", "core"]

## Additional Categories to Consider
- **glutes**: Exercises that primarily target the gluteal muscles
- **unilateral**: Exercises performed with one limb at a time
- **cardio**: Exercises with cardiovascular benefits

## Progress Tracking

### Completed Files
- [x] compound-lifts-data.json - All exercises updated with multiple categories and strength standards
- [x] isolation-exercises-data.json - All exercises updated with multiple categories and strength standards
- [x] bodyweight-exercises-data.json - All exercises updated with multiple categories and strength standards

## Category Review
Some exercises are not showing up in expected categories. Need to review all exercises to ensure they have appropriate category assignments:

### Primary Categories
- **legs**: All lower body exercises (squats, deadlifts, lunges, leg extensions, etc.)
- **chest**: All chest exercises (bench press, push-ups, chest flies, etc.)
- **back**: All back exercises (rows, pull-ups, lat pulldowns, etc.)
- **shoulders**: All shoulder exercises (overhead press, lateral raises, face pulls, etc.)
- **arms**: All arm-focused exercises (bicep curls, tricep extensions, etc.)
- **core**: All core exercises (planks, Russian twists, etc.)

### Secondary Categories
- **compound**: Multi-joint exercises that work multiple muscle groups
- **isolation**: Single-joint exercises that target specific muscles
- **push**: Exercises where weight is pushed away from the body
- **pull**: Exercises where weight is pulled toward the body
- **bodyweight**: Exercises using body weight as resistance
- **unilateral**: Exercises performed with one limb at a time
- **cardio**: Exercises with cardiovascular benefits

## Next Steps
1. Test the strength standards calculations in the UI
2. Verify that all exercises appear in the appropriate category filters
3. Add any missing exercises to the database
4. Consider adding more detailed filtering options (equipment type, difficulty level, etc.)
