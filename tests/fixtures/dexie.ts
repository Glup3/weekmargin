import Dexie from "dexie";

const databaseName = new URLSearchParams(location.search).get("database");
const save = document.querySelector("button");
const result = document.querySelector("output");

if (!databaseName?.startsWith("weekmargin-test-") || !save || !result) {
  throw new Error("Missing test database name or fixture elements");
}

const db = new Dexie(databaseName);
db.version(1).stores({ records: "id" });
const records = db.table<{ id: string; value: string }, string>("records");

try {
  const record = await records.get("sample");
  result.value = record?.value ?? "Empty";
} finally {
  db.close({ disableAutoOpen: false });
}

save.disabled = false;
save.addEventListener("click", () => {
  void db
    .transaction("rw", records, () => records.put({ id: "sample", value: "Synthetic week" }))
    .then(() => {
      db.close();
      result.value = "Committed";
    })
    .catch((error: unknown) => {
      db.close();
      result.value = String(error);
    });
});
