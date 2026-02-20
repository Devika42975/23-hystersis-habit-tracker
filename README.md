# Habit Tracker App

A beautiful, feature-rich habit tracking application built with pure HTML, CSS, and JavaScript. Track your daily habits, visualize your progress with a heatmap calendar, and analyze your consistency over time.

## Features

- ✅ **Add, Edit, Delete Habits**: Full CRUD functionality for managing your habits
- 📅 **Daily Completion Tracking**: Mark habits as complete for any day
- 🔥 **Calendar Heatmap**: Visual representation of your habit consistency
- 🎨 **Color Intensity**: Heatmap colors intensify based on completion frequency
- 📊 **Monthly & Yearly View**: Toggle between 30-day and 365-day views
- 💾 **LocalStorage Persistence**: All data saved locally in your browser
- 📱 **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- 🔥 **Streak Counter**: Track consecutive days for each habit
- 📈 **Progress Analytics**: Comprehensive statistics and insights

## Getting Started

1. Open `index.html` in your web browser
2. Add your first habit using the form
3. Mark habits as complete each day
4. View your progress in the heatmap and analytics

No installation or dependencies required!

## How to Use

### Adding Habits

1. Enter a habit name in the "Add New Habit" form
2. Choose a color for your habit
3. Click "Add Habit"
4. Your habit will appear in the habits list

### Completing Habits

- Click "Complete Today" button on any habit card
- The button will change to "✓ Completed" when done
- Click again to unmark if needed
- You can mark habits complete for any day by clicking on the calendar squares

### Viewing Progress

- **Habit Cards**: Each habit shows:
  - Current streak (consecutive days)
  - This week's completion count
  - This month's completion count
  - Total completions

- **Calendar Heatmap**: 
  - Green squares show days with completions
  - Darker green = more habits completed that day
  - Hover over squares to see details
  - Today is highlighted with a blue border

- **Analytics Dashboard**:
  - Total habits tracked
  - Total completions across all habits
  - Best streak achieved
  - Weekly and monthly completion rates
  - Most consistent habit

### Editing Habits

1. Click "Edit" on any habit card
2. Modify the name or color
3. Click "Save Changes" or "Delete Habit"

### Calendar Views

- **Month View**: Shows last 30 days (default)
- **Year View**: Shows last 365 days
- Toggle between views using the buttons above the habits list

## Technologies Used

- **HTML5**: Semantic markup structure
- **CSS3**: Modern styling with gradients, animations, and responsive design
- **JavaScript (ES6+)**: Vanilla JavaScript with no dependencies
- **LocalStorage API**: For data persistence
- **Google Fonts**: Inter and Poppins for professional typography

## Project Structure

```
habit-tracker/
├── index.html      # Main HTML structure
├── styles.css      # All styling and responsive design
├── script.js       # Application logic and functionality
└── README.md       # This file
```

## Browser Compatibility

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Features Explained

### Heatmap Colors

The calendar heatmap uses a color intensity system:
- **Light gray**: No completions
- **Light green**: 1-39% of habits completed
- **Medium green**: 40-59% of habits completed
- **Dark green**: 60-79% of habits completed
- **Very dark green**: 80-100% of habits completed

### Streak Calculation

Streaks are calculated by counting consecutive days from today backwards. If you miss a day, the streak resets.

### Analytics

The analytics section provides:
- **Total Habits**: Number of active habits being tracked
- **Total Completions**: Sum of all habit completions across all time
- **Best Streak**: Longest consecutive day streak across all habits
- **Completion Rates**: Percentage of possible completions achieved
- **Most Consistent**: Habit with the highest completion rate

## Data Storage

All data is stored locally in your browser using localStorage. This means:
- ✅ No server required
- ✅ Works offline
- ✅ Private and secure
- ⚠️ Data is browser-specific (clearing browser data will delete habits)

## Customization

### Changing Colors

Edit the color options in `index.html`:
```html
<option value="#6366f1">Blue</option>
<!-- Add more colors as needed -->
```

### Adjusting Heatmap Intensity

Modify the `getCompletionLevel` function in `script.js` to change how colors are assigned based on completion percentage.

## Tips for Success

1. **Start Small**: Begin with 2-3 habits to build consistency
2. **Be Consistent**: Try to complete habits at the same time each day
3. **Review Regularly**: Check your heatmap weekly to see patterns
4. **Don't Break the Chain**: Maintain streaks to build momentum
5. **Celebrate Progress**: Use analytics to see how far you've come

## Future Enhancements

Potential features to add:
- Habit categories/tags
- Custom habit colors
- Reminders/notifications
- Export data (CSV/JSON)
- Habit templates
- Social sharing
- Dark mode toggle
- Habit notes/journaling
- Goal setting and tracking

## License

This project is open source and available for educational purposes.

## Credits

Built with pure HTML, CSS, and JavaScript - no frameworks or libraries required!
