import * as XLSX from "xlsx";

export function importTopics(file, onSuccess, onError, maxTopics = 5) {
  const reader = new FileReader();

  reader.onload = (event) => {
    try {
      const workbook = XLSX.read(event.target.result, {
        type: "array",
      });

      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: "",
      });

      const topics = rows
        .slice(1)
        .map((row) => String(row[0]).trim())
        .filter(Boolean);

      if (topics.length === 0) {
        onError("No topics found in file!");
      } else if (topics.length > maxTopics) {
        onError(`Maximum ${maxTopics} topics allowed!`);
      } else {
        onSuccess(topics);
      }
    } catch {
      onError("Unable to read this file!");
    }
  };

  reader.onerror = () => onError("File reading failed!");
  reader.readAsArrayBuffer(file);
}

export function exportTopics(savedDays) {
  const rows = savedDays.flatMap((item) =>
    item.topics.map((topic, index) => ({
      Day: item.day,
      Date: item.date,
      Topic_No: index + 1,
      Topic: topic,
    })),
  );

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "PostFlow History");

  XLSX.writeFile(workbook, "PostFlow_History.xlsx");
}
