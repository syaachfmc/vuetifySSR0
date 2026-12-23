// File Name : ./GAS/GAS.js


/**
 * =========================================================
 * CONFIGURATION
 * =========================================================
 */

const SCRIPT_TIMEZONE = "Asia/Jakarta";


/**
 * =========================================================
 * DATE HELPERS
 * =========================================================
 */

/**
 * Mengubah ISO date string menjadi Date object.
 *
 * ISO datetime akan dikonversi berdasarkan timezone project.
 * Tanggal disimpan pada pukul 12:00 untuk menghindari
 * pergeseran tanggal akibat batas tengah malam.
 */
function normalizeDateValue(value) {
  if (value instanceof Date) {
    if (isNaN(value.getTime())) return "";

    value = Utilities.formatDate(
      value,
      SCRIPT_TIMEZONE,
      "yyyy-MM-dd"
    );
  }

  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();

  const match = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/
  );

  if (!match) {
    return value;
  }

  let year;
  let month;
  let day;

  if (trimmed.includes("T")) {
    const parsedDate = new Date(trimmed);

    if (isNaN(parsedDate.getTime())) {
      return value;
    }

    const localDate = Utilities.formatDate(
      parsedDate,
      SCRIPT_TIMEZONE,
      "yyyy-MM-dd"
    );

    const parts = localDate.split("-").map(Number);

    year = parts[0];
    month = parts[1];
    day = parts[2];

  } else {
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  }

  // Validasi tanggal
  const checkDate = new Date(
    Date.UTC(year, month - 1, day)
  );

  if (
    checkDate.getUTCFullYear() !== year ||
    checkDate.getUTCMonth() !== month - 1 ||
    checkDate.getUTCDate() !== day
  ) {
    return value;
  }

  return new Date(
    year,
    month - 1,
    day,
    12,
    0,
    0
  );
}


/**
 * Mengubah Date object menjadi Google Sheets serial number.
 */
function toSheetSerial(date) {
  const localDate = Utilities.formatDate(
    date,
    SCRIPT_TIMEZONE,
    "yyyy-MM-dd"
  );

  const parts = localDate.split("-").map(Number);

  return String(
    Math.floor(
      Date.UTC(
        parts[0],
        parts[1] - 1,
        parts[2]
      ) / 86400000
    ) + 25569
  );
}


/**
 * Memeriksa apakah nilai merupakan Date valid.
 */
function isDateValue(value) {
  return (
    value instanceof Date &&
    !isNaN(value.getTime())
  );
}


/**
 * Normalisasi nilai sebelum disimpan ke Google Sheets.
 *
 * Boolean dan Number tetap mempertahankan tipe aslinya.
 */
function normalizeRowValue(value) {
  if (value === undefined || value === null) {
    return "";
  }

  return normalizeDateValue(value);
}


/**
 * Normalisasi nilai setelah dibaca dari Google Sheets.
 *
 * Date   -> Sheet Serial String
 * Boolean -> Boolean
 * Number  -> Number
 * String  -> String
 * Empty   -> ""
 */
function normalizeReadValue(value) {
  if (value === undefined || value === null) {
    return "";
  }

  if (isDateValue(value)) {
    return toSheetSerial(value);
  }

  // Jangan gunakan String(value) di sini.
  // Pertahankan tipe data aslinya.
  return value;
}


/**
 * =========================================================
 * COMMON HELPERS
 * =========================================================
 */

/**
 * Mengambil header sheet.
 */
function getSheetHeaders(sheet) {
  const lastCol = sheet.getLastColumn();

  if (lastCol < 1) {
    throw new Error(
      `Header di sheet "${sheet.getName()}" kosong`
    );
  }

  return sheet
    .getRange(1, 1, 1, lastCol)
    .getValues()[0]
    .map(header => String(header ?? "").trim());
}


/**
 * Membuat Set untuk skipColumns.
 */
function getSkipSet(skipColumns) {
  return new Set(
    (Array.isArray(skipColumns) ? skipColumns : [])
      .map(col => String(col).trim())
      .filter(Boolean)
  );
}


/**
 * =========================================================
 * GET DATA
 * =========================================================
 */

function getData(ProjectID, GsheetID, sheetName) {
  if (!ProjectID || !GsheetID || !sheetName) {
    throw new Error(
      "ProjectID, GsheetID dan sheetName wajib disediakan"
    );
  }

  const ss = SpreadsheetApp.openById(GsheetID);
  const sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    throw new Error(
      `Sheet "${sheetName}" tidak ditemukan`
    );
  }

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();

  if (lastRow < 2 || lastCol < 1) {
    return [];
  }

  const headers = getSheetHeaders(sheet);

  const projectColIndex = headers.indexOf("ProjectID");

  if (projectColIndex === -1) {
    throw new Error(
      `Kolom "ProjectID" tidak ditemukan di sheet "${sheetName}"`
    );
  }

  const values = sheet
    .getRange(2, 1, lastRow - 1, lastCol)
    .getValues();

  return values
    .filter(row => {
      const rowProjectID = String(
        row[projectColIndex] ?? ""
      ).trim();

      return (
        rowProjectID === String(ProjectID).trim() &&
        row[0] !== "" &&
        row[0] !== null
      );
    })
    .map(row => {
      const obj = {};

      headers.forEach((header, index) => {
        if (!header) return;

        obj[header] = normalizeReadValue(row[index]);
      });

      return obj;
    });
}


/**
 * =========================================================
 * GET REQUEST
 * =========================================================
 */

function doGet(e) {
  try {
    const ProjectID = e?.parameter?.ProjectID;
    const GsheetID = e?.parameter?.GsheetID;
    const sheetName = e?.parameter?.sheetName;

    const data = getData(
      ProjectID,
      GsheetID,
      sheetName
    );

    return ContentService
      .createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        message: error.message
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}


/**
 * =========================================================
 * ADD DATA
 * =========================================================
 */

function addData(payload = {}) {
  const ProjectID = String(
    payload.ProjectID ?? ""
  ).trim();

  const GsheetID = String(
    payload.GsheetID ?? ""
  ).trim();

  const sheetName = String(
    payload.sheetName ?? ""
  ).trim();

  const rowData = payload.data;
  const skipSet = getSkipSet(payload.skipColumns);

  if (!ProjectID || !GsheetID || !sheetName) {
    throw new Error(
      "ProjectID, GsheetID dan sheetName wajib disediakan"
    );
  }

  if (
    !rowData ||
    typeof rowData !== "object" ||
    Array.isArray(rowData)
  ) {
    throw new Error("data wajib berupa object");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const ss = SpreadsheetApp.openById(GsheetID);
    const sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      throw new Error(
        `Sheet "${sheetName}" tidak ditemukan`
      );
    }

    const headers = getSheetHeaders(sheet);

    const projectColIndex = headers.indexOf("ProjectID");

    if (projectColIndex === -1) {
      throw new Error(
        `Kolom "ProjectID" tidak ditemukan di sheet "${sheetName}"`
      );
    }

    const normalizedRecord = {
      ...rowData,
      ProjectID
    };

    const dateColumns = [];

    const newRow = headers.map((header, index) => {
      if (!header) return "";

      if (
        header !== "id" &&
        skipSet.has(header)
      ) {
        return "";
      }

      const value = normalizeRowValue(
        normalizedRecord[header]
      );

      if (isDateValue(value)) {
        dateColumns.push(index + 1);
      }

      return value;
    });

    if (String(newRow[0] ?? "").trim() === "") {
      throw new Error(
        "Nilai pada kolom pertama (id) tidak boleh kosong"
      );
    }

    sheet.appendRow(newRow);

    const newRowNumber = sheet.getLastRow();

    // Format tanggal
    dateColumns.forEach(col => {
      sheet
        .getRange(newRowNumber, col)
        .setNumberFormat("dd mmm yyyy");
    });

    return {
      success: true,
      message: "Data berhasil ditambahkan",
      record: normalizedRecord
    };

  } finally {
    lock.releaseLock();
  }
}


/**
 * =========================================================
 * UPDATE DATA
 * =========================================================
 */

function updateData(payload = {}) {
  const ProjectID = String(
    payload.ProjectID ?? ""
  ).trim();

  const GsheetID = String(
    payload.GsheetID ?? ""
  ).trim();

  const sheetName = String(
    payload.sheetName ?? ""
  ).trim();

  const idColumn = String(
    payload.idColumn ?? "id"
  ).trim() || "id";

  const rowData = payload.data;

  const rowId = String(
    payload.id ?? rowData?.[idColumn] ?? ""
  ).trim();

  const skipSet = getSkipSet(payload.skipColumns);

  if (!ProjectID || !GsheetID || !sheetName) {
    throw new Error(
      "ProjectID, GsheetID dan sheetName wajib disediakan"
    );
  }

  if (!rowId) {
    throw new Error(
      `Nilai "${idColumn}" wajib disediakan untuk updateData`
    );
  }

  if (
    !rowData ||
    typeof rowData !== "object" ||
    Array.isArray(rowData)
  ) {
    throw new Error("data wajib berupa object");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const ss = SpreadsheetApp.openById(GsheetID);
    const sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      throw new Error(
        `Sheet "${sheetName}" tidak ditemukan`
      );
    }

    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();

    if (lastRow < 2 || lastCol < 1) {
      throw new Error("Data tidak ditemukan di sheet");
    }

    const headers = getSheetHeaders(sheet);

    const projectColIndex = headers.indexOf("ProjectID");

    if (projectColIndex === -1) {
      throw new Error(
        `Kolom "ProjectID" tidak ditemukan di sheet "${sheetName}"`
      );
    }

    const idColIndex = headers.indexOf(idColumn);

    if (idColIndex === -1) {
      throw new Error(
        `Kolom "${idColumn}" tidak ditemukan di sheet "${sheetName}"`
      );
    }

    const values = sheet
      .getRange(2, 1, lastRow - 1, lastCol)
      .getValues();

    let targetRowIndex = -1;

    for (let i = 0; i < values.length; i++) {
      const rowProjectId = String(
        values[i][projectColIndex] ?? ""
      ).trim();

      const currentId = String(
        values[i][idColIndex] ?? ""
      ).trim();

      if (
        rowProjectId === ProjectID &&
        currentId === rowId
      ) {
        targetRowIndex = i;
        break;
      }
    }

    if (targetRowIndex === -1) {
      throw new Error(
        `Row dengan ${idColumn}="${rowId}" untuk ProjectID="${ProjectID}" tidak ditemukan`
      );
    }

    const existingRow = values[targetRowIndex];

    const normalizedRecord = {
      ...rowData,
      ProjectID,
      [idColumn]: rowId
    };

    const dateColumns = [];

    const updatedRow = headers.map((header, colIdx) => {
      if (!header) {
        return existingRow[colIdx];
      }

      // Pertahankan formula atau nilai kolom yang di-skip.
      if (
        header !== idColumn &&
        skipSet.has(header)
      ) {
        return existingRow[colIdx];
      }

      // Pertahankan nilai lama jika field tidak dikirim.
      if (
        !Object.prototype.hasOwnProperty.call(
          normalizedRecord,
          header
        )
      ) {
        return existingRow[colIdx];
      }

      const value = normalizeRowValue(
        normalizedRecord[header]
      );

      if (isDateValue(value)) {
        dateColumns.push(colIdx + 1);
      }

      // false dan 0 tetap dipertahankan.
      return value;
    });

    const targetRowNumber = targetRowIndex + 2;

    sheet
      .getRange(targetRowNumber, 1, 1, lastCol)
      .setValues([updatedRow]);

    // Format tanggal
    dateColumns.forEach(col => {
      sheet
        .getRange(targetRowNumber, col)
        .setNumberFormat("dd mmm yyyy");
    });

    return {
      success: true,
      message: "Data berhasil diperbarui",
      updatedId: rowId,
      updatedRow: targetRowNumber,
      record: normalizedRecord
    };

  } finally {
    lock.releaseLock();
  }
}


/**
 * =========================================================
 * DELETE DATA
 * =========================================================
 */

function deleteData(payload = {}) {
  const ProjectID = String(
    payload.ProjectID ?? ""
  ).trim();

  const GsheetID = String(
    payload.GsheetID ?? ""
  ).trim();

  const sheetName = String(
    payload.sheetName ?? ""
  ).trim();

  const idColumn = String(
    payload.idColumn ?? "id"
  ).trim() || "id";

  const rowId = String(
    payload.id ?? payload.data?.[idColumn] ?? ""
  ).trim();

  if (!ProjectID || !GsheetID || !sheetName) {
    throw new Error(
      "ProjectID, GsheetID dan sheetName wajib disediakan"
    );
  }

  if (!rowId) {
    throw new Error(
      "id data yang akan dihapus wajib disediakan"
    );
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const ss = SpreadsheetApp.openById(GsheetID);
    const sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      throw new Error(
        `Sheet "${sheetName}" tidak ditemukan`
      );
    }

    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();

    if (lastRow < 2 || lastCol < 1) {
      throw new Error("Data tidak ditemukan di sheet");
    }

    const headers = getSheetHeaders(sheet);

    const projectColIndex = headers.indexOf("ProjectID");

    if (projectColIndex === -1) {
      throw new Error(
        `Kolom "ProjectID" tidak ditemukan di sheet "${sheetName}"`
      );
    }

    const idColIndex = headers.indexOf(idColumn);

    if (idColIndex === -1) {
      throw new Error(
        `Kolom "${idColumn}" tidak ditemukan di sheet "${sheetName}"`
      );
    }

    const values = sheet
      .getRange(2, 1, lastRow - 1, lastCol)
      .getValues();

    let targetRowNumber = -1;

    for (let i = 0; i < values.length; i++) {
      const rowProjectId = String(
        values[i][projectColIndex] ?? ""
      ).trim();

      const currentId = String(
        values[i][idColIndex] ?? ""
      ).trim();

      if (
        rowProjectId === ProjectID &&
        currentId === rowId
      ) {
        targetRowNumber = i + 2;
        break;
      }
    }

    if (targetRowNumber === -1) {
      throw new Error(
        `Row dengan ${idColumn}="${rowId}" untuk ProjectID="${ProjectID}" tidak ditemukan`
      );
    }

    sheet.deleteRow(targetRowNumber);

    return {
      success: true,
      message: "Data berhasil dihapus",
      deletedId: rowId,
      deletedRow: targetRowNumber
    };

  } finally {
    lock.releaseLock();
  }
}


/**
 * =========================================================
 * POST REQUEST
 * =========================================================
 */

function doPost(e) {
  try {
    const rawBody = e?.postData?.contents ?? "{}";
    const body = JSON.parse(rawBody);

    const action = String(
      body.action ?? "add"
    ).trim().toLowerCase();

    const commonPayload = {
      ProjectID:
        body.ProjectID ?? e?.parameter?.ProjectID,

      GsheetID:
        body.GsheetID ?? e?.parameter?.GsheetID,

      sheetName:
        body.sheetName ?? e?.parameter?.sheetName
    };

    let result;

    if (action === "delete") {
      result = deleteData({
        ...commonPayload,
        id: body.id ?? body.data?.id,
        idColumn: body.idColumn ?? "id",
        data: body.data
      });

    } else if (action === "update") {
      result = updateData({
        ...commonPayload,
        id: body.id ?? body.data?.id,
        idColumn: body.idColumn ?? "id",
        skipColumns: body.skipColumns ?? [],
        data: body.data ?? body
      });

    } else if (action === "add") {
      result = addData({
        ...commonPayload,
        skipColumns: body.skipColumns ?? [],
        data: body.data ?? body
      });

    } else {
      throw new Error(
        `Action "${action}" tidak dikenal`
      );
    }

    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        success: false,
        message: error.message
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
