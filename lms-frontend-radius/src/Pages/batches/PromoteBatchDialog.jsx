import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  FormHelperText,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  getAllClassesApi,
  getBatchAcademicYearsApi,
  getBatchUsersApi,
  promoteBatchApi,
} from "../../service/services/palioManagementApi";

const NEW_YEAR = "__new__";

/** "2025-2026" -> "2026-2027" */
const nextYear = (year) => {
  const m = /^(\d{4})-(\d{4})$/.exec(year || "");
  return m ? `${+m[1] + 1}-${+m[2] + 1}` : "";
};

/** Suggests "7-A 2026-27" from "6-A 2025-26" */
const suggestName = (name, year) => {
  const short = year ? `${year.slice(0, 4)}-${year.slice(7)}` : "";
  const bumped = name
    .replace(/\d{4}-\d{2,4}/, "")
    .replace(/^(\d+)/, (n) => String(+n + 1))
    .trim();
  return short ? `${bumped} ${short}` : bumped;
};

const validYear = (y) => {
  const m = /^(\d{4})-(\d{4})$/.exec(y || "");
  return !!m && +m[2] === +m[1] + 1;
};

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * Moves selected students of one batch and year into another batch and year.
 * Accounts, login IDs and results stay; their old place is kept as history.
 * Joining a year that already has students gives them that year's subjects.
 */
const PromoteBatchDialog = ({ open, batches, onClose, onPromoted }) => {
  const [fromId, setFromId] = useState("");
  const [years, setYears] = useState([]);
  const [fromYear, setFromYear] = useState("");
  const [students, setStudents] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [target, setTarget] = useState("new");
  const [toName, setToName] = useState("");
  const [toId, setToId] = useState("");
  const [toYears, setToYears] = useState([]);
  const [toYearChoice, setToYearChoice] = useState(NEW_YEAR);
  const [newYear, setNewYear] = useState("");
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState("");
  const [endOld, setEndOld] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFromId("");
    setYears([]);
    setFromYear("");
    setStudents(null);
    setSelected(new Set());
    setTarget("new");
    setToName("");
    setToId("");
    setToYears([]);
    setToYearChoice(NEW_YEAR);
    setNewYear("");
    setClassId("");
    setEndOld(true);
    setError("");
    getAllClassesApi()
      .then((res) => setClasses(res?.data?.getAllClasses || []))
      .catch(() => setError("Classes could not be loaded."));
  }, [open]);

  const chooseBatch = async (id) => {
    setFromId(id);
    setFromYear("");
    setStudents(null);
    setSelected(new Set());
    if (toId === id) chooseTarget("");
    try {
      const res = await getBatchAcademicYearsApi(id);
      const list = [...(res?.data?.getBatchAcademicYears || [])].sort().reverse();
      setYears(list);
      if (list.length) chooseYear(id, list[0]);
    } catch {
      setError("Academic years could not be loaded.");
    }
  };

  const chooseYear = async (id, year) => {
    setFromYear(year);
    setNewYear(nextYear(year));
    const from = batches.find((b) => b.id === id);
    setToName(suggestName(from?.name || "", nextYear(year)));
    setStudents(null);
    setSelected(new Set());
    try {
      const res = await getBatchUsersApi(id, [year]);
      const list = (res?.data?.getBatchUsers || [])
        .filter((u) => u.status === "active" && (!u.role || u.role === "student"))
        .sort((a, b) =>
          `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
        );
      setStudents(list);
      setSelected(new Set(list.map((u) => u.userId)));
    } catch {
      setStudents([]);
      setError("Students could not be loaded.");
    }
  };

  const chooseTarget = async (id) => {
    setToId(id);
    setToYears([]);
    setToYearChoice(NEW_YEAR);
    if (!id) return;
    try {
      const res = await getBatchAcademicYearsApi(id);
      const list = [...(res?.data?.getBatchAcademicYears || [])].sort().reverse();
      setToYears(list);
      // Default to the batch's present (latest) year, if it has students
      if (list.length) setToYearChoice(list[0]);
    } catch {
      setError("Academic years of that batch could not be loaded.");
    }
  };

  const toggle = (userId) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });

  const all = students?.length || 0;
  const count = selected.size;
  const allChecked = all > 0 && count === all;
  const joinsExistingYear = target === "existing" && toId && toYearChoice !== NEW_YEAR;
  const toYear = joinsExistingYear ? toYearChoice : newYear.trim();
  // A joined year normally brings its class; ask only if it has none
  const needsClass = !joinsExistingYear || /no class yet/.test(error);
  const fromName = batches.find((b) => b.id === fromId)?.name || "";
  const toBatchName =
    target === "new" ? toName.trim() : batches.find((b) => b.id === toId)?.name || "";

  const yearError = useMemo(() => {
    if (joinsExistingYear || !newYear.trim()) return "";
    if (!validYear(newYear.trim())) return "Use the format 2026-2027.";
    if (target === "existing" && toYears.includes(newYear.trim())) {
      return "This batch already has this year. Choose it from the list above.";
    }
    return "";
  }, [joinsExistingYear, newYear, target, toYears]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");
      const res = await promoteBatchApi({
        from_batch_id: fromId,
        from_academic_year: fromYear,
        user_ids: allChecked ? [] : [...selected],
        ...(target === "new" ? { to_batch_name: toName.trim() } : { to_batch_id: toId }),
        to_academic_year: toYear,
        class_id: needsClass ? classId || null : null,
        end_old_classes: endOld,
      });
      if (res?.errors?.length) throw new Error(res.errors[0].message);
      const r = res.data.promoteBatch;
      const parts = [
        `${plural(r.moved, "student")} moved to '${r.batch_name}' for ${toYear}` +
          (r.already_there ? ` (${r.already_there} were already there)` : "") +
          ".",
      ];
      if (joinsExistingYear) {
        parts.push(
          r.content_copied
            ? "They now have the subjects already assigned to that batch."
            : "That batch has no subjects assigned for this year yet."
        );
      } else {
        parts.push("Next: assign subjects to this batch on the Palio page as usual.");
      }
      parts.push(
        r.left_behind
          ? `${plural(r.left_behind, "student")} stay in '${fromName}' for ${fromYear}.`
          : `'${fromName}' has no students left for ${fromYear}.`
      );
      onPromoted(parts.join(" "));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const ready =
    fromId &&
    fromYear &&
    count > 0 &&
    validYear(toYear) &&
    !yearError &&
    (!needsClass || classId !== "") &&
    (target === "new" ? toName.trim() : toId);

  return (
    <Dialog open={open} onClose={() => !saving && onClose()} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Promote Students</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Moves the selected students into another batch. Their accounts, login IDs
              and results are kept.
            </Typography>

            {/* 1. From */}
            <Stack direction="row" spacing={2}>
              <TextField
                select
                fullWidth
                label="From batch"
                value={fromId}
                onChange={(e) => chooseBatch(e.target.value)}
              >
                {batches.map((b) => (
                  <MenuItem key={b.id} value={b.id}>
                    {b.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Academic year"
                value={fromYear}
                onChange={(e) => chooseYear(fromId, e.target.value)}
                disabled={!years.length}
                sx={{ width: 190, flexShrink: 0 }}
              >
                {years.map((y) => (
                  <MenuItem key={y} value={y}>
                    {y}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            {fromId && !years.length && (
              <Alert severity="info">This batch has no students right now.</Alert>
            )}

            {/* 2. Students */}
            {fromYear && students === null && <CircularProgress size={24} />}
            {students?.length === 0 && (
              <Alert severity="info">
                No active students in this batch for {fromYear}.
              </Alert>
            )}
            {all > 0 && (
              <Box sx={{ border: 1, borderColor: "divider", borderRadius: 1 }}>
                <FormControlLabel
                  sx={{ px: 1.5, py: 0.5, m: 0, width: "100%" }}
                  control={
                    <Checkbox
                      checked={allChecked}
                      indeterminate={count > 0 && !allChecked}
                      onChange={() =>
                        setSelected(
                          allChecked ? new Set() : new Set(students.map((u) => u.userId))
                        )
                      }
                    />
                  }
                  label={<b>Select all ({count} of {all} selected)</b>}
                />
                <Divider />
                <Box sx={{ maxHeight: 220, overflowY: "auto", px: 1.5 }}>
                  {students.map((u) => (
                    <FormControlLabel
                      key={u.userId}
                      sx={{ display: "flex", m: 0 }}
                      control={
                        <Checkbox
                          size="small"
                          checked={selected.has(u.userId)}
                          onChange={() => toggle(u.userId)}
                        />
                      }
                      label={
                        <Typography variant="body2">
                          {`${u.firstName} ${u.lastName}`.trim() || u.email}
                          <Typography component="span" variant="caption" color="text.secondary">
                            {"  "}
                            {u.loginId || u.email}
                          </Typography>
                        </Typography>
                      }
                    />
                  ))}
                </Box>
                {count > 0 && count < all && (
                  <>
                    <Divider />
                    <FormHelperText sx={{ px: 1.5, py: 0.75, m: 0 }}>
                      {plural(all - count, "student")} not selected will stay in &apos;
                      {fromName}&apos; for {fromYear}.
                    </FormHelperText>
                  </>
                )}
              </Box>
            )}

            {/* 3. To */}
            <RadioGroup
              row
              value={target}
              onChange={(e) => {
                setTarget(e.target.value);
                setError("");
              }}
            >
              <FormControlLabel value="new" control={<Radio />} label="Create a new batch" />
              <FormControlLabel value="existing" control={<Radio />} label="Use an existing batch" />
            </RadioGroup>

            {target === "new" ? (
              <TextField
                fullWidth
                label="New batch name"
                value={toName}
                onChange={(e) => setToName(e.target.value)}
                helperText="For example 7-A 2026-27"
              />
            ) : (
              <Stack direction="row" spacing={2}>
                <TextField
                  select
                  fullWidth
                  label="To batch"
                  value={toId}
                  onChange={(e) => chooseTarget(e.target.value)}
                >
                  {batches
                    .filter((b) => b.id !== fromId)
                    .map((b) => (
                      <MenuItem key={b.id} value={b.id}>
                        {b.name}
                      </MenuItem>
                    ))}
                </TextField>
                <TextField
                  select
                  label="Academic year"
                  value={toYearChoice}
                  onChange={(e) => setToYearChoice(e.target.value)}
                  disabled={!toId}
                  sx={{ width: 190, flexShrink: 0 }}
                >
                  {toYears.map((y) => (
                    <MenuItem key={y} value={y}>
                      {y}
                    </MenuItem>
                  ))}
                  <MenuItem value={NEW_YEAR}>
                    <i>New academic year</i>
                  </MenuItem>
                </TextField>
              </Stack>
            )}

            {(target === "new" || toId) && (
              <Stack direction="row" spacing={2}>
                {!joinsExistingYear && (
                  <TextField
                    fullWidth
                    label="New academic year"
                    value={newYear}
                    onChange={(e) => setNewYear(e.target.value)}
                    error={!!yearError}
                    helperText={yearError || "Format 2026-2027"}
                  />
                )}
                {needsClass && (
                  <TextField
                    select
                    fullWidth
                    label="Class for the new year"
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                  >
                    {classes.map((c) => (
                      <MenuItem key={c.class_id} value={c.class_id}>
                        {c.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              </Stack>
            )}
            {joinsExistingYear ? (
              <Alert severity="info">
                The students join &apos;{toBatchName}&apos; for {toYearChoice} and get the
                subjects already assigned to that batch for {toYearChoice}.
              </Alert>
            ) : (
              (target === "new" || toId) && (
                <Alert severity="info">
                  This is a new academic year for the batch. After promoting, assign the
                  class&apos;s subjects to the batch on the Palio page as usual.
                </Alert>
              )
            )}

            {/* 4. Old class */}
            <Box>
              <FormControlLabel
                control={
                  <Checkbox checked={endOld} onChange={(e) => setEndOld(e.target.checked)} />
                }
                label="Remove their old class and its subjects"
              />
              <FormHelperText sx={{ mt: 0, ml: 4 }}>
                {endOld
                  ? "They stop seeing last year's subjects. Their answers and results are kept."
                  : "They keep seeing last year's subjects as well as the new ones."}
              </FormHelperText>
            </Box>
            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={saving || !ready}>
            {saving ? "Promoting..." : count && count < all ? `Promote ${count}` : "Promote"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default PromoteBatchDialog;
