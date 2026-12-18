// Shared demo data for all five Tunnel Crack Monitor screens.
//
// ILLUSTRATIVE SAMPLE DATA ONLY. No value here is a measurement, a test result or a
// customer statement. Tunnel geometry, widths, confidences, positions and review
// outcomes are invented to show what the screens do in different situations.
//
// Edit this file to change the demo. The screens derive everything else from it:
// - rule severity from width_mm and the placeholder thresholds below (empty if no scale)
// - flags: rule_vlm_disagree, no_scale, low_confidence, position_unknown, position_error_gt_target
// - the final severity and severity_source (human if reviewed, else rule, else VLM)
// - coverage % per run, unreviewed counts, queue order and the Health figures
//
// Field names follow the Crack Record Contract (PRD.md §12) and the additions
// proposed in solution_design_v1.md §1 (surface, scale_source, review_state).
// Unknown values are null, never 0.

window.DEMO_DATA = {
  tunnel: {
    name: 'Demo tunnel (sample)',
    length_m: 1000,
    portal_start: { id: 'P1', chainage_m: 0, lat: 3.100000, lon: 101.600000 }, // sample coordinates
    portal_end: { id: 'P2', chainage_m: 1000 },
    bearing_deg: 60 // sample alignment direction, used only to turn chainage into lat/lon
  },

  // Placeholder rule-severity thresholds (provenance: initial). Not customer-approved;
  // S1 to S3 stay proposed classes (CLAUDE.md rule 7).
  severity_rule: { provenance: 'initial', s1_below_mm: 0.3, s2_below_mm: 1.0 },

  position_target_m: 0.5, // WA-13 working assumption (±0.5 m), used for the position flag
  low_confidence_below: 0.6, // det_confidence or VLM confidence under this goes to the low-confidence stratum

  runs: [
    {
      run_id: 'R-0004', date: '2026-12-17', walked_m: 1000,
      sync: { state: 'uploading', uploaded_pct: 38 },
      anchor: 'surveyed portal P1', position_method: 'VIO + markers',
      coverage: null // not computed until the upload completes
    },
    {
      run_id: 'R-0003', date: '2026-12-10', walked_m: 1000,
      sync: { state: 'complete' },
      anchor: 'surveyed portal P1', position_method: 'VIO + markers',
      coverage: {
        ceiling: [[0, 290], [340, 560], [640, 860], [910, 1000]],
        wall_left: [[0, 420], [490, 760], [820, 1000]],
        wall_right: [[20, 310], [370, 680], [740, 960]],
        floor: [[0, 190], [260, 440], [580, 780]]
      }
    },
    {
      run_id: 'R-0002', date: '2026-12-03', walked_m: 1000,
      sync: { state: 'complete' },
      anchor: 'surveyed portal P1', position_method: 'VIO + markers',
      coverage: {
        ceiling: [[0, 260], [320, 540], [610, 830], [900, 980]],
        wall_left: [[0, 420], [470, 740], [800, 960]],
        wall_right: [[30, 300], [360, 650], [720, 940]],
        floor: [[0, 170], [250, 420], [560, 720]]
      }
    },
    {
      run_id: 'R-0001', date: '2026-11-26', walked_m: 1000,
      sync: { state: 'partial', uploaded_to_m: 620 }, // upload interrupted; resumable
      anchor: 'surveyed portal P1', position_method: 'VIO + markers',
      coverage: {
        ceiling: [[0, 210], [230, 500]],
        wall_left: [[0, 330], [350, 620]],
        wall_right: [[0, 290], [350, 600]],
        floor: [[0, 180], [240, 400]]
      }
    }
  ],

  // One record per physical crack. review is null until a person has reviewed it.
  // review.reference_width_mm: width the reviewer measured on site with a crack-width gauge.
  // flags here hold only what the device sets itself; the screens derive the rest.
  cracks: [
    // ---- R-0003: 14 records, 5 reviewed, 9 waiting in the queue
    { crack_id: 'R3-C01', run_id: 'R-0003', first_frame: 1446, last_frame: 1471, det_confidence: 0.91, class_pred: 'crack', surface: 'wall_left', width_mm: 0.19, length_mm: 310, scale_source: 'depth', vlm_severity: 'S1', vlm_confidence: 0.90, vlm_description: 'thin straight crack, dry surface', chainage_m: 48.2, position_error_m: 0.4, position_source: 'odometry', flags: [],
      review: { at: '2026-12-11 09:12', reviewer: 'Reviewer A', action: 'Confirm', human_class: 'crack', human_severity: 'S1', reference_width_mm: 0.20, reason: 'Width checked with gauge on site.' } },
    { crack_id: 'R3-C02', run_id: 'R-0003', first_frame: 3540, last_frame: 3561, det_confidence: 0.58, class_pred: 'spalling', surface: 'ceiling', width_mm: null, length_mm: null, scale_source: null, vlm_severity: 'S2', vlm_confidence: 0.61, vlm_description: 'surface loss around a joint, possible spalling', chainage_m: 118.0, position_error_m: 0.4, position_source: 'odometry', flags: [], review: null },
    { crack_id: 'R3-C03', run_id: 'R-0003', first_frame: 5352, last_frame: 5390, det_confidence: 0.88, class_pred: 'crack', surface: 'wall_right', width_mm: 0.33, length_mm: 540, scale_source: 'depth', vlm_severity: 'S2', vlm_confidence: 0.80, vlm_description: 'continuous crack, slight staining', chainage_m: 178.4, position_error_m: 0.5, position_source: 'odometry', flags: [],
      review: { at: '2026-12-11 09:30', reviewer: 'Reviewer A', action: 'Confirm', human_class: 'crack', human_severity: 'S2', reference_width_mm: 0.35, reason: 'Matches gauge reading.' } },
    { crack_id: 'R3-C04', run_id: 'R-0003', first_frame: 7080, last_frame: 7102, det_confidence: 0.81, class_pred: 'crack', surface: 'ceiling', width_mm: 0.55, length_mm: 620, scale_source: 'depth', vlm_severity: 'S1', vlm_confidence: 0.66, vlm_description: 'fine crack along a construction joint', chainage_m: 236.0, position_error_m: 0.5, position_source: 'odometry', flags: [], review: null },
    { crack_id: 'R3-C05', run_id: 'R-0003', first_frame: 9255, last_frame: 9270, det_confidence: 0.77, class_pred: 'crack', surface: 'floor', width_mm: 0.15, length_mm: 180, scale_source: 'depth', vlm_severity: 'S2', vlm_confidence: 0.52, vlm_description: 'short crack near a drainage channel, debris nearby', chainage_m: 308.5, position_error_m: 0.6, position_source: 'odometry', flags: [], review: null },
    { crack_id: 'R3-C06', run_id: 'R-0003', first_frame: 10923, last_frame: 10955, det_confidence: 0.84, class_pred: 'crack', surface: 'wall_left', width_mm: 0.47, length_mm: 700, scale_source: 'depth', vlm_severity: 'S3', vlm_confidence: 0.58, vlm_description: 'long crack with dark staining', chainage_m: 364.1, position_error_m: 0.5, position_source: 'odometry', flags: [],
      review: { at: '2026-12-11 10:04', reviewer: 'Reviewer A', action: 'Correct severity', human_class: 'crack', human_severity: 'S2', reference_width_mm: 0.50, reason: 'Staining is old efflorescence; width puts it in S2.' } },
    { crack_id: 'R3-C07', run_id: 'R-0003', first_frame: 12369, last_frame: 12401, det_confidence: 0.83, class_pred: 'crack', surface: 'wall_left', width_mm: 0.24, length_mm: 420, scale_source: 'depth', vlm_severity: 'S3', vlm_confidence: 0.41, vlm_description: 'branching crack, possible seepage', chainage_m: 412.3, position_error_m: 0.6, position_source: 'odometry', flags: [], review: null },
    { crack_id: 'R3-C08', run_id: 'R-0003', first_frame: 14607, last_frame: 14630, det_confidence: 0.86, class_pred: 'crack', surface: 'ceiling', width_mm: null, length_mm: null, scale_source: null, vlm_severity: 'S3', vlm_confidence: 0.79, vlm_description: 'wide open crack with an offset edge', chainage_m: 486.9, position_error_m: 1.8, position_source: 'odometry', flags: [],
      review: { at: '2026-12-11 10:40', reviewer: 'Reviewer B', action: 'Confirm', human_class: 'crack', human_severity: 'S3', reference_width_mm: null, reason: 'Ceiling out of depth range; graded from the image. Needs a gauge reading.' } },
    { crack_id: 'R3-C09', run_id: 'R-0003', first_frame: 16880, last_frame: 16894, det_confidence: 0.72, class_pred: 'crack', surface: 'floor', width_mm: 0.42, length_mm: 260, scale_source: 'depth', vlm_severity: 'S2', vlm_confidence: 0.70, vlm_description: 'crack partly covered by water film', chainage_m: null, position_error_m: null, position_source: null, flags: ['low_quality_evidence'], review: null }, // VIO tracking lost: position left empty
    { crack_id: 'R3-C10', run_id: 'R-0003', first_frame: 20844, last_frame: 20870, det_confidence: 0.79, class_pred: 'crack', surface: 'floor', width_mm: 0.62, length_mm: 480, scale_source: 'depth', vlm_severity: 'S2', vlm_confidence: 0.74, vlm_description: 'transverse crack across the walkway', chainage_m: 694.8, position_error_m: 1.5, position_source: 'odometry', flags: [], review: null },
    { crack_id: 'R3-C11', run_id: 'R-0003', first_frame: 24195, last_frame: 24233, det_confidence: 0.92, class_pred: 'crack', surface: 'wall_right', width_mm: 1.35, length_mm: 880, scale_source: 'depth', vlm_severity: 'S3', vlm_confidence: 0.88, vlm_description: 'wide crack with seepage and rust staining', chainage_m: 806.5, position_error_m: 0.9, position_source: 'odometry', flags: [], review: null },
    { crack_id: 'R3-C12', run_id: 'R-0003', first_frame: 25581, last_frame: 25600, det_confidence: 0.90, class_pred: 'crack', surface: 'wall_right', width_mm: 0.18, length_mm: 230, scale_source: 'depth', vlm_severity: 'S1', vlm_confidence: 0.83, vlm_description: 'hairline crack, dry', chainage_m: 852.7, position_error_m: 0.5, position_source: 'odometry', flags: ['random_sample'], review: null },
    { crack_id: 'R3-C13', run_id: 'R-0003', first_frame: 28155, last_frame: 28166, det_confidence: 0.55, class_pred: 'crack', surface: 'wall_left', width_mm: 0.21, length_mm: 150, scale_source: 'depth', vlm_severity: 'S1', vlm_confidence: 0.77, vlm_description: 'faint line, could be a surface scratch', chainage_m: 938.5, position_error_m: 0.5, position_source: 'odometry', flags: [], review: null },
    { crack_id: 'R3-C14', run_id: 'R-0003', first_frame: 23556, last_frame: 23580, det_confidence: 0.80, class_pred: 'crack', surface: 'ceiling', width_mm: 0.27, length_mm: 900, scale_source: 'depth', vlm_severity: 'S1', vlm_confidence: 0.86, vlm_description: 'straight line along the panel edge', chainage_m: 785.2, position_error_m: 0.9, position_source: 'odometry', flags: [],
      review: { at: '2026-12-11 11:02', reviewer: 'Reviewer B', action: 'Reclassify', human_class: 'other', human_severity: null, reference_width_mm: null, reason: 'Formwork joint, not a crack.' } },

    // ---- R-0002: 11 records, all reviewed
    { crack_id: 'R2-C01', run_id: 'R-0002', first_frame: 1503, last_frame: 1530, det_confidence: 0.89, class_pred: 'crack', surface: 'wall_left', width_mm: 0.17, length_mm: 300, scale_source: 'depth', vlm_severity: 'S1', vlm_confidence: 0.88, vlm_description: 'thin straight crack', chainage_m: 50.1, position_error_m: 0.4, position_source: 'odometry', flags: [],
      review: { at: '2026-12-04 08:50', reviewer: 'Reviewer A', action: 'Confirm', human_class: 'crack', human_severity: 'S1', reference_width_mm: 0.18, reason: 'Gauge reading agrees.' } },
    { crack_id: 'R2-C02', run_id: 'R-0002', first_frame: 3612, last_frame: 3630, det_confidence: 0.66, class_pred: 'spalling', surface: 'ceiling', width_mm: null, length_mm: null, scale_source: null, vlm_severity: 'S2', vlm_confidence: 0.64, vlm_description: 'surface loss around a joint', chainage_m: 120.4, position_error_m: 0.4, position_source: 'odometry', flags: [],
      review: { at: '2026-12-04 09:05', reviewer: 'Reviewer A', action: 'Confirm', human_class: 'spalling', human_severity: 'S2', reference_width_mm: null, reason: 'Spalling confirmed from access platform.' } },
    { crack_id: 'R2-C03', run_id: 'R-0002', first_frame: 5310, last_frame: 5338, det_confidence: 0.85, class_pred: 'crack', surface: 'wall_right', width_mm: 0.30, length_mm: 520, scale_source: 'depth', vlm_severity: 'S1', vlm_confidence: 0.70, vlm_description: 'continuous fine crack', chainage_m: 177.0, position_error_m: 0.5, position_source: 'odometry', flags: [],
      review: { at: '2026-12-04 09:20', reviewer: 'Reviewer A', action: 'Correct severity', human_class: 'crack', human_severity: 'S1', reference_width_mm: 0.28, reason: 'Gauge reads 0.28 mm; estimate was just over the S1 limit.' } },
    { crack_id: 'R2-C04', run_id: 'R-0002', first_frame: 7167, last_frame: 7190, det_confidence: 0.82, class_pred: 'crack', surface: 'ceiling', width_mm: 0.50, length_mm: 600, scale_source: 'depth', vlm_severity: 'S2', vlm_confidence: 0.75, vlm_description: 'crack along a construction joint', chainage_m: 238.9, position_error_m: 0.5, position_source: 'odometry', flags: [],
      review: { at: '2026-12-04 09:41', reviewer: 'Reviewer B', action: 'Confirm', human_class: 'crack', human_severity: 'S2', reference_width_mm: 0.46, reason: 'Agrees with gauge.' } },
    { crack_id: 'R2-C05', run_id: 'R-0002', first_frame: 10884, last_frame: 10915, det_confidence: 0.87, class_pred: 'crack', surface: 'wall_left', width_mm: 0.44, length_mm: 690, scale_source: 'depth', vlm_severity: 'S2', vlm_confidence: 0.80, vlm_description: 'long crack with old staining', chainage_m: 362.8, position_error_m: 0.5, position_source: 'odometry', flags: [],
      review: { at: '2026-12-04 10:02', reviewer: 'Reviewer B', action: 'Confirm', human_class: 'crack', human_severity: 'S2', reference_width_mm: 0.47, reason: 'Agrees with gauge.' } },
    { crack_id: 'R2-C06', run_id: 'R-0002', first_frame: 12354, last_frame: 12380, det_confidence: 0.80, class_pred: 'crack', surface: 'wall_left', width_mm: 0.22, length_mm: 400, scale_source: 'depth', vlm_severity: 'S2', vlm_confidence: 0.55, vlm_description: 'branching crack', chainage_m: 411.8, position_error_m: 0.6, position_source: 'odometry', flags: [],
      review: { at: '2026-12-04 10:15', reviewer: 'Reviewer A', action: 'Correct severity', human_class: 'crack', human_severity: 'S1', reference_width_mm: 0.20, reason: 'Hairline width; branching alone does not raise the class.' } },
    { crack_id: 'R2-C07', run_id: 'R-0002', first_frame: 14625, last_frame: 14650, det_confidence: 0.84, class_pred: 'crack', surface: 'ceiling', width_mm: null, length_mm: null, scale_source: null, vlm_severity: 'S3', vlm_confidence: 0.70, vlm_description: 'wide open crack', chainage_m: 487.5, position_error_m: 1.6, position_source: 'odometry', flags: [],
      review: { at: '2026-12-04 10:31', reviewer: 'Reviewer B', action: 'Confirm', human_class: 'crack', human_severity: 'S3', reference_width_mm: 1.20, reason: 'Gauge reading from access platform.' } },
    { crack_id: 'R2-C08', run_id: 'R-0002', first_frame: 18540, last_frame: 18577, det_confidence: 0.90, class_pred: 'crack', surface: 'wall_right', width_mm: 0.92, length_mm: 850, scale_source: 'depth', vlm_severity: 'S3', vlm_confidence: 0.80, vlm_description: 'wide crack with seepage', chainage_m: 618.0, position_error_m: 0.7, position_source: 'odometry', flags: [],
      review: { at: '2026-12-04 10:55', reviewer: 'Reviewer A', action: 'Correct severity', human_class: 'crack', human_severity: 'S3', reference_width_mm: 1.05, reason: 'Gauge reads 1.05 mm; width was underestimated.' } },
    { crack_id: 'R2-C09', run_id: 'R-0002', first_frame: 21009, last_frame: 21033, det_confidence: 0.78, class_pred: 'crack', surface: 'floor', width_mm: 0.58, length_mm: 470, scale_source: 'depth', vlm_severity: 'S2', vlm_confidence: 0.70, vlm_description: 'transverse crack across the walkway', chainage_m: 700.3, position_error_m: 1.2, position_source: 'odometry', flags: [],
      review: { at: '2026-12-04 11:10', reviewer: 'Reviewer B', action: 'Confirm', human_class: 'crack', human_severity: 'S2', reference_width_mm: 0.60, reason: 'Agrees with gauge.' } },
    { crack_id: 'R2-C10', run_id: 'R-0002', first_frame: 23517, last_frame: 23540, det_confidence: 0.79, class_pred: 'crack', surface: 'ceiling', width_mm: 0.26, length_mm: 880, scale_source: 'depth', vlm_severity: 'S1', vlm_confidence: 0.80, vlm_description: 'straight line along the panel edge', chainage_m: 783.9, position_error_m: 0.8, position_source: 'odometry', flags: [],
      review: { at: '2026-12-04 11:24', reviewer: 'Reviewer B', action: 'Reclassify', human_class: 'other', human_severity: null, reference_width_mm: null, reason: 'Formwork joint, not a crack.' } },
    { crack_id: 'R2-C11', run_id: 'R-0002', first_frame: 27306, last_frame: 27330, det_confidence: 0.86, class_pred: 'crack', surface: 'wall_left', width_mm: 0.19, length_mm: 240, scale_source: 'depth', vlm_severity: 'S1', vlm_confidence: 0.85, vlm_description: 'hairline crack, dry', chainage_m: 910.2, position_error_m: 0.5, position_source: 'odometry', flags: [],
      review: { at: '2026-12-04 11:40', reviewer: 'Reviewer A', action: 'Confirm', human_class: 'crack', human_severity: 'S1', reference_width_mm: 0.21, reason: 'Agrees with gauge.' } },

    // ---- R-0001: upload stopped at 620 m; 6 records uploaded, none reviewed yet
    { crack_id: 'R1-C01', run_id: 'R-0001', first_frame: 1485, last_frame: 1510, det_confidence: 0.84, class_pred: 'crack', surface: 'wall_left', width_mm: 0.16, length_mm: 290, scale_source: 'depth', vlm_severity: 'S1', vlm_confidence: 0.84, vlm_description: 'thin straight crack', chainage_m: 49.5, position_error_m: 0.4, position_source: 'odometry', flags: [], review: null },
    { crack_id: 'R1-C02', run_id: 'R-0001', first_frame: 3576, last_frame: 3590, det_confidence: 0.52, class_pred: 'spalling', surface: 'ceiling', width_mm: null, length_mm: null, scale_source: null, vlm_severity: 'S2', vlm_confidence: 0.57, vlm_description: 'possible surface loss, image dark', chainage_m: 119.2, position_error_m: 0.4, position_source: 'odometry', flags: ['low_quality_evidence'], review: null },
    { crack_id: 'R1-C03', run_id: 'R-0001', first_frame: 7203, last_frame: 7225, det_confidence: 0.80, class_pred: 'crack', surface: 'ceiling', width_mm: 0.48, length_mm: 590, scale_source: 'depth', vlm_severity: 'S2', vlm_confidence: 0.72, vlm_description: 'crack along a construction joint', chainage_m: 240.1, position_error_m: 0.5, position_source: 'odometry', flags: [], review: null },
    { crack_id: 'R1-C04', run_id: 'R-0001', first_frame: 10950, last_frame: 10978, det_confidence: 0.85, class_pred: 'crack', surface: 'wall_left', width_mm: 0.41, length_mm: 680, scale_source: 'depth', vlm_severity: 'S2', vlm_confidence: 0.79, vlm_description: 'long crack with old staining', chainage_m: 365.0, position_error_m: 0.6, position_source: 'odometry', flags: [], review: null },
    { crack_id: 'R1-C05', run_id: 'R-0001', first_frame: 12387, last_frame: 12410, det_confidence: 0.78, class_pred: 'crack', surface: 'wall_left', width_mm: 0.20, length_mm: 390, scale_source: 'depth', vlm_severity: 'S2', vlm_confidence: 0.60, vlm_description: 'branching crack', chainage_m: 412.9, position_error_m: 0.7, position_source: 'odometry', flags: [], review: null },
    { crack_id: 'R1-C06', run_id: 'R-0001', first_frame: 14649, last_frame: 14670, det_confidence: 0.83, class_pred: 'crack', surface: 'ceiling', width_mm: null, length_mm: null, scale_source: null, vlm_severity: 'S3', vlm_confidence: 0.74, vlm_description: 'wide open crack', chainage_m: 488.3, position_error_m: 1.7, position_source: 'odometry', flags: [], review: null }
  ]
};
