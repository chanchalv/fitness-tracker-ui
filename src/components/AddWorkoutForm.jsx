import { useEffect, useState } from "react";
import axios from "axios";

export default function AddWorkoutForm({
  refreshWorkouts,
  editWorkout,
  onUpdateComplete,
  apiBaseUrl,
}) {
  const [workout, setWorkout] = useState({
    workoutName: "",
    durationMinutes: "",
    caloriesBurned: "",
    workoutDate: "",
    notes: "",
  });

  useEffect(() => {
    if (editWorkout) {
      setWorkout({
        workoutName: editWorkout.workoutName || "",
        durationMinutes: editWorkout.durationMinutes || "",
        caloriesBurned: editWorkout.caloriesBurned || "",
        workoutDate: editWorkout.workoutDate || "",
        notes: editWorkout.notes || "",
      });
    }
  }, [editWorkout]);

  const handleChange = (e) => {
    setWorkout({
      ...workout,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setWorkout({
      workoutName: "",
      durationMinutes: "",
      caloriesBurned: "",
      workoutDate: "",
      notes: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      workoutName: workout.workoutName,
      durationMinutes: Number(workout.durationMinutes),
      caloriesBurned: Number(workout.caloriesBurned),
      workoutDate: workout.workoutDate,
      notes: workout.notes,
    };

    try {
      if (editWorkout) {
        await axios.put(`${apiBaseUrl}/${editWorkout.id}`, payload);
        onUpdateComplete();
      } else {
        await axios.post(apiBaseUrl, payload);
        refreshWorkouts();
      }

      resetForm();
    } catch (error) {
      console.error("Error saving workout:", error);
      alert("Failed to save workout.");
    }
  };

  return (
    <form
  onSubmit={handleSubmit}
  className="shadow rounded-2xl p-6 transition-colors bg-white dark:bg-gray-800"
>
      <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-white">
        {editWorkout ? "Edit Workout" : "Add Workout"}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <input
          type="text"
          name="workoutName"
          placeholder="Workout Name"
          value={workout.workoutName}
          onChange={handleChange}
          className="border p-3 rounded-xl bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white placeholder-gray-400 dark:placeholder-gray-300"
          required
        />

        <input
          type="number"
          name="durationMinutes"
          placeholder="Duration"
          value={workout.durationMinutes}
          onChange={handleChange}
          className="border p-3 rounded-xl bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white placeholder-gray-400 dark:placeholder-gray-300"
          required
        />

        <input
          type="number"
          name="caloriesBurned"
          placeholder="Calories"
          value={workout.caloriesBurned}
          onChange={handleChange}
          className="border p-3 rounded-xl bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white placeholder-gray-400 dark:placeholder-gray-300"
          required
        />

        <input
          type="date"
          name="workoutDate"
          value={workout.workoutDate}
          onChange={handleChange}
          className="border p-3 rounded-xl bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white placeholder-gray-400 dark:placeholder-gray-300"
          required
        />

        <input
          type="text"
          name="notes"
          placeholder="Notes"
          value={workout.notes}
          onChange={handleChange}
          className="border p-3 rounded-xl bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white placeholder-gray-400 dark:placeholder-gray-300"
        />
      </div>

      <button
        type="submit"
        className={`mt-5 text-white px-5 py-3 rounded-xl ${
          editWorkout
            ? "bg-yellow-500 hover:bg-yellow-600"
            : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        {editWorkout ? "Update Workout" : "Add Workout"}
      </button>
    </form>
  );
}