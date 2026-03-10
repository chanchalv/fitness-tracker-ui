import { useEffect, useState } from "react";
import axios from "axios";
import AddWorkoutForm from "./AddWorkoutForm";
import WorkoutChart from "./WorkoutChart";
import WorkoutCalendar from "./WorkoutCalendar";

export default function Dashboard() {
  const [workouts, setWorkouts] = useState([]);
  const [editWorkout, setEditWorkout] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
const [filterDate, setFilterDate] = useState("");
const [minCalories, setMinCalories] = useState("");
const [darkMode, setDarkMode] = useState(false);

  const API_BASE_URL = "https://workout-tracker-api-lxrj.onrender.com/api/workouts";

  const fetchWorkouts = async () => {
    try {
      const res = await axios.get(API_BASE_URL);
      setWorkouts(res.data);
    } catch (err) {
      console.error("Error fetching workouts:", err);
    }
  };

  useEffect(() => {
    fetchWorkouts();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this workout?");
    if (!confirmed) return;

    try {
      await axios.delete(`${API_BASE_URL}/${id}`);
      fetchWorkouts();
    } catch (err) {
      console.error("Error deleting workout:", err);
      alert("Failed to delete workout.");
    }
  };

  const handleEdit = (workout) => {
    setEditWorkout(workout);
  };

  const handleUpdateComplete = () => {
    setEditWorkout(null);
    fetchWorkouts();
  };

  const totalCalories = workouts.reduce(
    (sum, w) => sum + (w.caloriesBurned || 0),
    0
  );

  const avgDuration =
    workouts.length > 0
      ? Math.round(
          workouts.reduce((sum, w) => sum + (w.durationMinutes || 0), 0) /
            workouts.length
        )
      : 0;

const workoutDates = workouts
  .map((w) => w.workoutDate)
  .filter(Boolean)
  .sort();

let currentStreak = 0;
let bestStreak = 0;
let tempStreak = 1;

for (let i = 1; i < workoutDates.length; i++) {
  const prev = new Date(workoutDates[i - 1]);
  const curr = new Date(workoutDates[i]);

  const diff = (curr - prev) / (1000 * 60 * 60 * 24);

  if (diff === 1) {
    tempStreak++;
  } else {
    bestStreak = Math.max(bestStreak, tempStreak);
    tempStreak = 1;
  }
}

bestStreak = Math.max(bestStreak, tempStreak);
currentStreak = tempStreak;

const mostFrequentWorkout = (() => {
  const countMap = {};

  workouts.forEach((w) => {
    const name = w.workoutName || "Unknown";
    countMap[name] = (countMap[name] || 0) + 1;
  });

  let mostFrequent = "No data";
  let maxCount = 0;

  for (const name in countMap) {
    if (countMap[name] > maxCount) {
      maxCount = countMap[name];
      mostFrequent = name;
    }
  }

  return mostFrequent;
})();

const longestWorkout = workouts.reduce((max, w) => {
  return (w.durationMinutes || 0) > (max.durationMinutes || 0) ? w : max;
}, { durationMinutes: 0, workoutName: "No data" });

const averageCalories =
  workouts.length > 0
    ? Math.round(
        workouts.reduce(
          (sum, w) => sum + Number(w.caloriesBurned || 0),
          0
        ) / workouts.length
      )
    : 0;

const today = new Date();
const oneWeekAgo = new Date();
oneWeekAgo.setDate(today.getDate() - 7);

const weeklyWorkouts = workouts.filter((w) => {
  if (!w.workoutDate) return false;
  const d = new Date(w.workoutDate);
  return d >= oneWeekAgo && d <= today;
});

const weeklyCalories = weeklyWorkouts.reduce(
  (sum, w) => sum + Number(w.caloriesBurned || 0),
  0
);

const aiInsight = (() => {
  if (workouts.length === 0) {
    return "Start logging workouts to unlock your fitness insights.";
  }

  if (currentStreak >= 5) {
    return `Amazing consistency! You're on a ${currentStreak}-day streak. Keep the momentum going.`;
  }

  if (weeklyCalories >= 1000) {
    return `Great work this week — you burned ${weeklyCalories} calories in the last 7 days.`;
  }

  if (mostFrequentWorkout !== "No data") {
    return `Your most consistent workout is ${mostFrequentWorkout}. That seems to be your strength zone.`;
  }

  return "You're building a solid routine. Keep showing up and tracking your progress.";
})();



    const filteredWorkouts = workouts.filter((w) => {
  const matchesName = w.workoutName
    ?.toLowerCase()
    .includes(searchTerm.toLowerCase());

  const matchesDate = filterDate
    ? w.workoutDate === filterDate
    : true;

  const matchesCalories = minCalories
    ? w.caloriesBurned >= Number(minCalories)
    : true;

  return matchesName && matchesDate && matchesCalories;
});

console.log("Workouts data:", workouts);
  return (
    <div
  className={`min-h-screen p-6 md:p-10 transition-colors ${
    darkMode ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-900"
  }`}
>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-white-900 mb-8">
          Fitness Tracker Dashboard
        </h1>

         <button
    onClick={() => setDarkMode(!darkMode)}
    className="px-4 py-2 rounded-xl bg-gray-800 text-white hover:bg-gray-700"
  >
    {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
  </button>
<div className="mb-8">
        <AddWorkoutForm
          refreshWorkouts={fetchWorkouts}
          editWorkout={editWorkout}
          onUpdateComplete={handleUpdateComplete}
          apiBaseUrl={API_BASE_URL}
        />
      </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 mt-8">
          <div
  className={`rounded-2xl shadow p-6 ${
    darkMode ? "bg-gray-800" : "bg-white"
  }`}
>
            <p className="text-sm text-gray-500 mb-2">Total Workouts</p>
            <h2 className="text-3xl font-bold text-gray-900">
              {workouts.length}
            </h2>
          </div>

          <div
  className={`rounded-2xl shadow p-6 ${
    darkMode ? "bg-gray-800" : "bg-white"
  }`}
>
            <p className="text-sm text-gray-500 mb-2">Calories Burned</p>
            <h2 className="text-3xl font-bold text-gray-900">
              {totalCalories}
            </h2>
          </div>

         <div
  className={`rounded-2xl shadow p-6 ${
    darkMode ? "bg-gray-800" : "bg-white"
  }`}
>
            <p className="text-sm text-gray-500 mb-2">Average Duration</p>
            <h2 className="text-3xl font-bold text-gray-900">
              {avgDuration} min
            </h2>
          </div>
        </div>

        <div
  className={`rounded-3xl shadow p-6 mb-8 ${
    darkMode
      ? "bg-gradient-to-r from-indigo-900 to-purple-900 text-white"
      : "bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
  }`}
>
  <div className="flex items-center gap-3 mb-4">
    <div className="text-3xl">🧠</div>
    <div>
      <h2 className="text-2xl font-semibold">AI Fitness Insights</h2>
      <p className="text-sm opacity-90">
        Smart observations based on your workout history
      </p>
    </div>
  </div>

  <p className="text-lg font-medium mb-6 leading-relaxed">
    {aiInsight}
  </p>

  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
    <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
      <p className="text-sm opacity-80">Most Frequent Workout</p>
      <h3 className="text-xl font-bold mt-2">
        {mostFrequentWorkout}
      </h3>
    </div>

    <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
      <p className="text-sm opacity-80">Weekly Calories</p>
      <h3 className="text-xl font-bold mt-2">
        {weeklyCalories}
      </h3>
    </div>

    <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
      <p className="text-sm opacity-80">Avg Calories / Workout</p>
      <h3 className="text-xl font-bold mt-2">
        {averageCalories}
      </h3>
    </div>

    <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
      <p className="text-sm opacity-80">Longest Workout</p>
      <h3 className="text-xl font-bold mt-2">
        {longestWorkout.workoutName || "No data"} ({longestWorkout.durationMinutes || 0} min)
      </h3>
    </div>
  </div>
</div>
      <div className="bg-orange-500 text-white rounded-2xl p-6 shadow">
  <p className="text-sm opacity-80">🔥 Current Streak</p>
  <h2 className="text-3xl font-bold">{currentStreak} days</h2>
</div>

<div className="bg-purple-600 text-white rounded-2xl p-6 shadow">
  <p className="text-sm opacity-80">🏆 Best Streak</p>
  <h2 className="text-3xl font-bold">{bestStreak} days</h2>
</div>

<div
  className={`rounded-2xl shadow p-6 ${
    darkMode ? "bg-gray-800" : "bg-white"
  }`}
>  <h2 className="text-xl font-semibold mb-4">Filter Workouts</h2>

  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

    <input
      type="text"
      placeholder="Search workout..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      className="border p-3 rounded-xl bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white placeholder-gray-400 dark:placeholder-gray-300"
    />

    <input
      type="date"
      value={filterDate}
      onChange={(e) => setFilterDate(e.target.value)}
      className="border p-3 rounded-xl bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white placeholder-gray-400 dark:placeholder-gray-300"
    />

    <input
      type="number"
      placeholder="Min calories"
      value={minCalories}
      onChange={(e) => setMinCalories(e.target.value)}
      className="border p-3 rounded-xl bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white placeholder-gray-400 dark:placeholder-gray-300"
    />

  </div>
</div>




<div
  className={`rounded-2xl shadow p-6 ${
    darkMode ? "bg-gray-800" : "bg-white"
  }`}
>          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Recent Workouts
          </h2>

          {workouts.length === 0 ? (
            <p className="text-gray-500">No workouts added yet.</p>
          ) : (
            <div className="space-y-3">
              {filteredWorkouts.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-col md:flex-row md:items-center md:justify-between border rounded-xl p-4"
                >
                  <div>
                    <p className="font-semibold text-gray-900">
                      {w.workoutName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {w.notes || "No notes added"}
                    </p>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center gap-3 mt-3 md:mt-0 text-sm text-gray-700 placeholder-gray-400 dark:placeholder-gray-300">
                    <span>{w.durationMinutes} min</span>
                    <span>{w.caloriesBurned} cal</span>
                    <span>{w.workoutDate}</span>

                    <button
                      onClick={() => handleEdit(w)}
                      className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg placeholder-gray-400 dark:placeholder-gray-300"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(w.id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg placeholder-gray-400 dark:placeholder-gray-300"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <WorkoutChart workouts={workouts} />
        <WorkoutCalendar workouts={workouts} />
        
      </div>
    </div>
  );
}