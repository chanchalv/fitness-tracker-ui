import { useMemo, useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./WorkoutCalendar.css";

export default function WorkoutCalendar({ workouts }) {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const formatDate = (date) => {
    return date.toLocaleDateString("en-CA");
  };

  const selectedDateString = formatDate(selectedDate);

  const workoutsByDate = useMemo(() => {
    const grouped = {};
    workouts.forEach((workout) => {
      if (!grouped[workout.workoutDate]) {
        grouped[workout.workoutDate] = [];
      }
      grouped[workout.workoutDate].push(workout);
    });
    return grouped;
  }, [workouts]);

  const selectedDayWorkouts = workoutsByDate[selectedDateString] || [];

  const currentMonth = selectedDate.getMonth();
  const currentYear = selectedDate.getFullYear();

  const monthlyWorkouts = workouts.filter((w) => {
    if (!w.workoutDate) return false;
    const d = new Date(w.workoutDate);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const monthlyCalories = monthlyWorkouts.reduce(
    (sum, w) => sum + (w.caloriesBurned || 0),
    0
  );

  const averageDuration =
    monthlyWorkouts.length > 0
      ? Math.round(
          monthlyWorkouts.reduce(
            (sum, w) => sum + (w.durationMinutes || 0),
            0
          ) / monthlyWorkouts.length
        )
      : 0;

  const workoutsPerDay = monthlyWorkouts.reduce((acc, w) => {
    acc[w.workoutDate] = (acc[w.workoutDate] || 0) + 1;
    return acc;
  }, {});

  const mostActiveDay =
    Object.keys(workoutsPerDay).length > 0
      ? Object.entries(workoutsPerDay).sort((a, b) => b[1] - a[1])[0][0]
      : "No data";

  const tileContent = ({ date, view }) => {
    if (view !== "month") return null;

    const dateKey = formatDate(date);
    const dayWorkouts = workoutsByDate[dateKey] || [];

    if (dayWorkouts.length === 0) return null;

    return (
      <div className="calendar-workout-preview">
        {dayWorkouts.slice(0, 2).map((w) => (
          <div
            key={w.id}
            className="calendar-chip"
            title={`${w.workoutName} • ${w.caloriesBurned} cal`}
          >
            {w.workoutName}
          </div>
        ))}
        {dayWorkouts.length > 2 && (
          <div className="calendar-more">+{dayWorkouts.length - 2} more</div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-3xl shadow p-6 mt-8">
      <h2 className="text-2xl font-semibold mb-6 text-gray-900">
        Workout Calendar
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-5 shadow-sm">
          <p className="text-sm opacity-90">Workouts This Month</p>
          <h3 className="text-3xl font-bold mt-2">{monthlyWorkouts.length}</h3>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-2xl p-5 shadow-sm">
          <p className="text-sm opacity-90">Calories This Month</p>
          <h3 className="text-3xl font-bold mt-2">{monthlyCalories}</h3>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-2xl p-5 shadow-sm">
          <p className="text-sm opacity-90">Avg Duration</p>
          <h3 className="text-3xl font-bold mt-2">{averageDuration} min</h3>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-2xl p-5 shadow-sm">
          <p className="text-sm opacity-90">Most Active Day</p>
          <h3 className="text-lg font-bold mt-2 break-words">{mostActiveDay}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6">
        <div className="calendar-wrapper">
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            tileContent={tileContent}
            className="modern-calendar"
          />
        </div>

        <div className="bg-gray-50 rounded-2xl p-5 border">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {selectedDate.toDateString()}
          </h3>

          {selectedDayWorkouts.length === 0 ? (
            <p className="text-gray-500">No workouts logged for this day.</p>
          ) : (
            <div className="space-y-3">
              {selectedDayWorkouts.map((w) => (
                <div
                  key={w.id}
                  className="bg-white border rounded-2xl p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">
                        🏋 {w.workoutName}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {w.notes || "No notes added"}
                      </p>
                    </div>
                    <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                      {w.durationMinutes} min
                    </span>
                  </div>

                  <div className="flex gap-4 mt-3 text-sm text-gray-700">
                    <span>🔥 {w.caloriesBurned} cal</span>
                    <span>📅 {w.workoutDate}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}