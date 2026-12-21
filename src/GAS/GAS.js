// File Name : ./GAS/GAS.js


function getData(ProjectID, GsheetID, sheetName) {
  if (!ProjectID || !GsheetID || !sheetName) {
    throw new Error(
      "ProjectID, GsheetID dan sheetName wajib disediakan"
    );
  }

  const ss = SpreadsheetApp.openById(GsheetID);
  const sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    throw new Error(`Sheet "${sheetName}" tidak ditemukan`);
  }

  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();

  if (lastRow < 2 || lastCol < 1) {
    return [];
  }

  const headers = sheet
    .getRange(1, 1, 1, lastCol)
    .getValues()[0]
    .map(h => String(h).trim());

  const projectColIndex = headers.indexOf('ProjectID');
  if (projectColIndex === -1) {
    throw new Error(
      `Kolom "ProjectID" tidak ditemukan di sheet "${sheetName}"`
    );
  }

  const values = sheet
    .getRange(2, 1, lastRow - 1, lastCol)
    .getValues();

  function toSheetSerial(date) {
    return String(
      Math.floor(
        Date.UTC(
          date.getFullYear(),
          date.getMonth(),
          date.getDate()
        ) / 86400000
      ) + 25569
    );
  }

  return values
    .filter(row => {
      const rowProjectID = String(
        row[projectColIndex] ?? ''
      ).trim();

      return rowProjectID === String(ProjectID).trim()
        && row[0] !== ''
        && row[0] !== null;
    })
    .map(row => {
      const obj = {};

      headers.forEach((header, index) => {
        if (!header) return;

        let value = row[index];

        if (value instanceof Date && !isNaN(value)) {
          value = toSheetSerial(value);
        } else {
          value = String(value ?? '');
        }

        obj[header] = value;
      });

      return obj;
    });
}

function doGet(e) {
  try {
    const ProjectID = e.parameter.ProjectID;
    const GsheetID = e.parameter.GsheetID;
    const sheetName = e.parameter.sheetName;

    const data = getData(ProjectID, GsheetID, sheetName);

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

function addData(payload = {}) {
  const ProjectID = String(payload.ProjectID ?? "").trim();
  const GsheetID = String(payload.GsheetID ?? "").trim();
  const sheetName = String(payload.sheetName ?? "").trim();
  const rowData = payload.data;
  const skipSet = new Set(
    (Array.isArray(payload.skipColumns) ? payload.skipColumns : [])
      .map(col => String(col).trim())
      .filter(Boolean)
  );

  if (!ProjectID || !GsheetID || !sheetName) {
    throw new Error(
      "ProjectID, GsheetID dan sheetName wajib disediakan"
    );
  }

  if (!rowData || typeof rowData !== "object" || Array.isArray(rowData)) {
    throw new Error("data wajib berupa object");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const ss = SpreadsheetApp.openById(GsheetID);
    const sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      throw new Error(`Sheet "${sheetName}" tidak ditemukan`);
    }

    const lastCol = sheet.getLastColumn();
    if (lastCol < 1) {
      throw new Error(`Header di sheet "${sheetName}" kosong`);
    }

    const headers = sheet
      .getRange(1, 1, 1, lastCol)
      .getValues()[0]
      .map(h => String(h).trim());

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

    const newRow = headers.map(header => {
      if (!header) return "";
      if (header !== "id" && skipSet.has(header)) return "";
      const val = normalizedRecord[header];
      return val === undefined || val === null ? "" : val;
    });

    if (String(newRow[0] ?? "").trim() === "") {
      throw new Error("Nilai pada kolom pertama (id) tidak boleh kosong");
    }

    sheet.appendRow(newRow);

    return {
      success: true,
      message: "Data berhasil ditambahkan",
      record: normalizedRecord
    };
  } finally {
    lock.releaseLock();
  }
}

function updateData(payload = {}) {
  const ProjectID = String(payload.ProjectID ?? "").trim();
  const GsheetID = String(payload.GsheetID ?? "").trim();
  const sheetName = String(payload.sheetName ?? "").trim();
  const idColumn = String(payload.idColumn ?? "id").trim() || "id";
  const rowData = payload.data;
  const rowId = String(payload.id ?? rowData?.[idColumn] ?? "").trim();
  const skipSet = new Set(
    (Array.isArray(payload.skipColumns) ? payload.skipColumns : [])
      .map(col => String(col).trim())
      .filter(Boolean)
  );

  if (!ProjectID || !GsheetID || !sheetName) {
    throw new Error(
      "ProjectID, GsheetID dan sheetName wajib disediakan"
    );
  }

  if (!rowId) {
    throw new Error(`Nilai "${idColumn}" wajib disediakan untuk updateData`);
  }

  if (!rowData || typeof rowData !== "object" || Array.isArray(rowData)) {
    throw new Error("data wajib berupa object");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const ss = SpreadsheetApp.openById(GsheetID);
    const sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      throw new Error(`Sheet "${sheetName}" tidak ditemukan`);
    }

    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();

    if (lastRow < 2 || lastCol < 1) {
      throw new Error("Data tidak ditemukan di sheet");
    }

    const headers = sheet
      .getRange(1, 1, 1, lastCol)
      .getValues()[0]
      .map(h => String(h).trim());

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
      const rowProjectId = String(values[i][projectColIndex] ?? "").trim();
      const currentId = String(values[i][idColIndex] ?? "").trim();

      if (rowProjectId === ProjectID && currentId === rowId) {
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

    const updatedRow = headers.map((header, colIdx) => {
      if (!header) return existingRow[colIdx];
      if (header !== idColumn && skipSet.has(header)) {
        return existingRow[colIdx];
      }
      if (!Object.prototype.hasOwnProperty.call(normalizedRecord, header)) {
        return existingRow[colIdx];
      }
      const val = normalizedRecord[header];
      return val === undefined || val === null ? "" : val;
    });

    const targetRowNumber = targetRowIndex + 2;
    sheet.getRange(targetRowNumber, 1, 1, lastCol).setValues([updatedRow]);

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

function deleteData(payload = {}) {
  const ProjectID = String(payload.ProjectID ?? "").trim();
  const GsheetID = String(payload.GsheetID ?? "").trim();
  const sheetName = String(payload.sheetName ?? "").trim();
  const idColumn = String(payload.idColumn ?? "id").trim() || "id";
  const rowId = String(payload.id ?? payload.data?.id ?? "").trim();

  if (!ProjectID || !GsheetID || !sheetName) {
    throw new Error(
      "ProjectID, GsheetID dan sheetName wajib disediakan"
    );
  }

  if (!rowId) {
    throw new Error("id data yang akan dihapus wajib disediakan");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const ss = SpreadsheetApp.openById(GsheetID);
    const sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      throw new Error(`Sheet "${sheetName}" tidak ditemukan`);
    }

    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();

    if (lastRow < 2 || lastCol < 1) {
      throw new Error("Data tidak ditemukan di sheet");
    }

    const headers = sheet
      .getRange(1, 1, 1, lastCol)
      .getValues()[0]
      .map(h => String(h).trim());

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
      const rowProjectId = String(values[i][projectColIndex] ?? "").trim();
      const currentId = String(values[i][idColIndex] ?? "").trim();

      if (rowProjectId === ProjectID && currentId === rowId) {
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

function doPost(e) {
  try {
    const rawBody = e?.postData?.contents ?? "{}";
    const body = JSON.parse(rawBody);

    const action = String(body.action ?? "add").trim().toLowerCase();

    const commonPayload = {
      ProjectID: body.ProjectID ?? e?.parameter?.ProjectID,
      GsheetID: body.GsheetID ?? e?.parameter?.GsheetID,
      sheetName: body.sheetName ?? e?.parameter?.sheetName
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
    } else {
      result = addData({
        ...commonPayload,
        skipColumns: body.skipColumns ?? [],
        data: body.data ?? body
      });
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