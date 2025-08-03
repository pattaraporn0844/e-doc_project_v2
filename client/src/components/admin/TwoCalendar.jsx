import React, { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { format, addYears } from "date-fns";
import { FaCalendarAlt } from "react-icons/fa";

const TwoCalendar = ({ selectedDate, onChange, disabled }) => {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const convertToBuddhistYear = (date) => {
    if (!date) return "";
    return format(addYears(date, 543), "d/M/yyyy"); // แปลง ค.ศ. เป็น พ.ศ.
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={convertToBuddhistYear(selectedDate)}
        className={`border rounded w-full p-2 ${
          disabled ? "bg-gray-200 cursor-not-allowed" : "bg-white cursor-pointer"
        }`}
        readOnly
        onClick={() => !disabled && setIsCalendarOpen(!isCalendarOpen)}
      />
      {!disabled && (
        <FaCalendarAlt
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 cursor-pointer"
          onClick={() => setIsCalendarOpen(!isCalendarOpen)}
        />
      )}
      {isCalendarOpen && !disabled && (
        <div className="absolute mt-1 bg-white shadow-lg z-10">
          <Calendar
            onChange={(date) => {
              if (typeof onChange === "function") {
                onChange(date); // ✅ เช็คให้แน่ใจว่าเป็นฟังก์ชัน
              } else {
                console.error("onChange is not a function", onChange);
              }
              setIsCalendarOpen(false);
            }}
            value={selectedDate}
            locale="th-TH"
          />
        </div>
      )}
    </div>
  );
};

export default TwoCalendar;


