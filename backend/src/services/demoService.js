// backend/src/services/demoService.js
import crypto from "node:crypto";

export function buildFictionalDemoWorkspace(kind = "concept") {
  const isExisting = kind === "existing";
  const today = new Date().toISOString().slice(0, 10);
  const productId = `prod_demo_${crypto.randomUUID().slice(0, 8)}`;

  const input = isExisting
    ? {
        product: "VoltTrack Pro Smart Bike Tail-Sensor (Fictional Demo)",
        version: "v2.4",
        url: "https://example.com/fictional-volttrack-pro",
        specifications:
          "Weatherproof bicycle rear radar and brake-light module combining 24 GHz millimeter-wave approaching-vehicle detection, 3-axis accelerometer deceleration triggering, adaptive high-lumen LED strobe patterns, ANT+ and Bluetooth Low Energy head-unit telemetry, and magnetic USB-C fast charging.",
        features: [
          "24 GHz millimeter-wave radar tracking approaching vehicle speed and distance",
          "3-axis accelerometer triggering high-intensity brake light on rapid deceleration",
          "Dual-radio ANT+ and BLE telemetry alerts to handlebar display",
        ],
        productKind: "existing",
        jurisdiction: "US",
        chronologyEnabled: true,
        cutoffMode: "manual",
        cutoffDate: "2024-06-15",
        grantBeforeLaunch: true,
      }
    : {
        product: "AeroPulse Smart Inhaler Cap (Fictional Demo)",
        version: "",
        url: "",
        specifications:
          "Snap-on medical inhaler dosage cap featuring optical plume-actuation sensing, differential pressure inhalation flow measurement, low-power Bluetooth mobile sync, haptic dose-reminder vibration, and capacitive skin-contact grip verification.",
        features: [
          "Optical sensor detecting aerosol plume release upon canister depression",
          "Differential pressure transducer measuring peak inspiratory flow rate",
          "Capacitive grip sensor confirming user hand contact before logging dose",
        ],
        productKind: "concept",
        jurisdiction: "US",
        chronologyEnabled: false,
        cutoffMode: "manual",
        cutoffDate: "",
        grantBeforeLaunch: false,
      };

  const launchDate = isExisting ? "2024-06-15" : null;
  const primaryBasis = isExisting ? "documented" : "declared";

  const features = isExisting
    ? [
        {
          id: "feat_1",
          name: "24 GHz Millimeter-Wave Vehicle Radar",
          scope:
            "Rearward FMCW radar sensing approaching traffic speed and range",
          origin: "user",
          basis: "documented",
          description:
            "Continuously monitors approaching vehicles behind the bicycle using a 24 GHz radar transceiver.",
          actualLaunchDate: launchDate,
        },
        {
          id: "feat_2",
          name: "Accelerometer Brake-Light Trigger",
          scope: "Deceleration-based high-lumen optical alert modulation",
          origin: "user",
          basis: "documented",
          description:
            "Detects sudden braking via a 3-axis accelerometer and switches rear LEDs to high-output alert mode.",
          actualLaunchDate: launchDate,
        },
        {
          id: "feat_3",
          name: "Dual ANT+ / BLE Telemetry Broadcast",
          scope: "Low-latency wireless threat alerts to handlebar computers",
          origin: "user",
          basis: "documented",
          description:
            "Streams vehicle count, distance, and relative speed to paired cycling displays over ANT+ and BLE.",
          actualLaunchDate: launchDate,
        },
        {
          id: "feat_4",
          name: "Dynamic Strobe Threat Escalation",
          scope: "Modulates flash frequency inversely to time-to-collision",
          origin: "generated",
          basis: "inferred",
          description:
            "Increases LED pulse frequency as an approaching vehicle closes within critical threshold distance.",
          actualLaunchDate: launchDate,
        },
      ]
    : [
        {
          id: "feat_1",
          name: "Optical Plume-Actuation Detector",
          scope: "IR emitter-photodiode pair verifying aerosol spray release",
          origin: "user",
          basis: "declared",
          description:
            "Detects aerosol mist scattering across the nozzle throat during canister depression.",
          actualLaunchDate: null,
        },
        {
          id: "feat_2",
          name: "Differential Inhalation Flow Sensor",
          scope: "MEMS pressure sensor measuring inspiratory flow rate",
          origin: "user",
          basis: "declared",
          description:
            "Measures pressure drop across the mouthpiece air channel to verify full inhalation timing.",
          actualLaunchDate: null,
        },
        {
          id: "feat_3",
          name: "Capacitive Grip Verification",
          scope: "Touch electrode confirming deliberate user handling",
          origin: "user",
          basis: "declared",
          description:
            "Prevents pocket false-triggers by requiring capacitive skin-contact detection before dose logging.",
          actualLaunchDate: null,
        },
        {
          id: "feat_4",
          name: "Haptic & BLE Adherence Sync",
          scope: "Local vibration cue paired with encrypted timestamp upload",
          origin: "generated",
          basis: "inferred",
          description:
            "Triggers tactile confirmation and transmits logged actuation events to a companion mobile app.",
          actualLaunchDate: null,
        },
      ];

  const sources = isExisting
    ? [
        {
          id: "src_product_url",
          url: "https://example.com/fictional-volttrack-pro",
          title: "VoltTrack Pro Official Specification Sheet (Fictional)",
          excerpt:
            "VoltTrack Pro integrates a 24 GHz millimeter-wave radar transceiver capable of detecting approaching vehicles up to 140 meters behind the rider, paired with a 3-axis accelerometer that triggers a 90-lumen brake alert and broadcasts real-time threat telemetry via ANT+ and Bluetooth Low Energy.",
          locator: "Product URL Body",
          accessDate: today,
          verifiedHtml: true,
        },
        {
          id: "src_pat_USDEMO101",
          url: "https://patents.google.com/",
          title:
            "US-DEMO-1010421-B2 — Bicycle Rearward Radar & Light System (Fictional)",
          excerpt:
            "1. A bicycle warning apparatus comprising: a rearward-facing millimeter-wave radar sensor configured to measure relative velocity of an approaching vehicle; a deceleration sensor coupled to a rear illumination array to increase optical output during braking; and a short-range wireless transmitter configured to transmit distance alerts to a handlebar-mounted display.",
          locator: "Claim 1",
          accessDate: today,
          verifiedHtml: true,
        },
        {
          id: "src_pat_USDEMO202",
          url: "https://patents.google.com/",
          title:
            "US-DEMO-2020888-B2 — Adaptive Strobe Bicycle Beacon (Fictional)",
          excerpt:
            "1. A cycling beacon comprising: a housing attachable to a seatpost; a range-finding radar unit determining time-to-collision; and a controller varying flash cadence proportionally to closing speed while logging GPS coordinates to internal flash memory.",
          locator: "Claim 1",
          accessDate: today,
          verifiedHtml: true,
        },
      ]
    : [
        {
          id: "src_declared_brief",
          url: "internal://submitted-brief",
          title: "Submitted Product / Concept Brief (Declared Internal Source)",
          excerpt:
            "Snap-on medical inhaler dosage cap featuring optical plume-actuation sensing, differential pressure inhalation flow measurement, low-power Bluetooth mobile sync, haptic dose-reminder vibration, and capacitive skin-contact grip verification.",
          locator: "User Brief",
          accessDate: today,
          verifiedHtml: false,
        },
        {
          id: "src_pat_USDEMO301",
          url: "https://patents.google.com/",
          title:
            "US-DEMO-3011904-B2 — Smart Metered-Dose Inhaler Cap (Fictional)",
          excerpt:
            "1. An inhaler monitoring attachment comprising: an optical emitter and photodetector positioned adjacent a discharge path to detect aerosol plume actuation; a pressure transducer measuring inspiratory airflow through an airway channel; and a wireless transceiver transmitting dose timestamps to an external computing device.",
          locator: "Claim 1",
          accessDate: today,
          verifiedHtml: true,
        },
        {
          id: "src_pat_USDEMO404",
          url: "https://patents.google.com/",
          title:
            "US-DEMO-4045512-B2 — Acoustic Breath-Actuated Dispenser (Fictional)",
          excerpt:
            "1. A medication dispenser comprising: an acoustic microphone capturing airflow turbulence noise; a mechanical spring counter incrementing a dial wheel; and a near-field induction coil powered exclusively by an external reader.",
          locator: "Claim 1",
          accessDate: today,
          verifiedHtml: true,
        },
      ];

  const candidates = isExisting
    ? [
        {
          id: "cand_demo_1",
          patentNumber: "US-DEMO-1010421-B2",
          productId,
          title: "Bicycle Rearward Radar & Brake-Alert System (Fictional)",
          jurisdiction: "US",
          grantStatus: "granted",
          priorityDate: "2020-03-10",
          relevantDisclosureDate: "2021-09-16",
          relevantDisclosureVerified: true,
          grantDate: "2023-04-18",
          claimNumber: "1",
          claimText: sources[1].excerpt,
          productScore: 88,
          featureScore: 90,
          featureId: "feat_1",
          assessmentReason:
            "Strong close match across millimeter-wave radar sensing, deceleration-triggered lighting, and wireless handlebar telemetry.",
          elements: [
            {
              id: "el_1_1",
              text: "a rearward-facing millimeter-wave radar sensor configured to measure relative velocity of an approaching vehicle",
              finding: "supported",
              featureId: "feat_1",
              implementation: "24 GHz millimeter-wave radar module",
              quote:
                "24 GHz millimeter-wave radar transceiver capable of detecting approaching vehicles",
              sourceId: "src_product_url",
              locator: "Product URL Body",
              rationale:
                "Product spec explicitly describes rearward 24 GHz radar detection of approaching traffic.",
              counterevidence: "",
              basis: primaryBasis,
            },
            {
              id: "el_1_2",
              text: "a deceleration sensor coupled to a rear illumination array to increase optical output during braking",
              finding: "supported",
              featureId: "feat_2",
              implementation: "3-axis accelerometer triggering 90-lumen LED",
              quote:
                "3-axis accelerometer that triggers a 90-lumen brake alert",
              sourceId: "src_product_url",
              locator: "Product URL Body",
              rationale:
                "Accelerometer directly increases rear light output during braking deceleration.",
              counterevidence: "",
              basis: primaryBasis,
            },
            {
              id: "el_1_3",
              text: "a short-range wireless transmitter configured to transmit distance alerts to a handlebar-mounted display",
              finding: "supported",
              featureId: "feat_3",
              implementation: "ANT+ and BLE telemetry radio",
              quote:
                "broadcasts real-time threat telemetry via ANT+ and Bluetooth Low Energy",
              sourceId: "src_product_url",
              locator: "Product URL Body",
              rationale:
                "ANT+ and BLE transmit distance and threat alerts to cycling computers.",
              counterevidence: "",
              basis: primaryBasis,
            },
          ],
        },
        {
          id: "cand_demo_2",
          patentNumber: "US-DEMO-2020888-B2",
          productId,
          title: "Adaptive Strobe Bicycle Beacon with GPS Logger (Fictional)",
          jurisdiction: "US",
          grantStatus: "granted",
          priorityDate: "2022-05-01",
          relevantDisclosureDate: "2023-11-02",
          relevantDisclosureVerified: false,
          grantDate: "2025-02-11",
          claimNumber: "1",
          claimText: sources[2].excerpt,
          productScore: 62,
          featureScore: 58,
          featureId: "feat_4",
          assessmentReason:
            "Partial overlap on adaptive flash cadence; missing evidence of onboard GPS logging and granted after launch cutoff.",
          elements: [
            {
              id: "el_2_1",
              text: "a controller varying flash cadence proportionally to closing speed while logging GPS coordinates to internal flash memory",
              finding: "missing",
              featureId: "feat_4",
              implementation: "No onboard GPS logging documented",
              quote:
                "24 GHz millimeter-wave radar transceiver capable of detecting approaching vehicles",
              sourceId: "src_product_url",
              locator: "Product URL Body",
              rationale:
                "Spec confirms radar sensing, but does not confirm GPS coordinate logging in flash memory.",
              counterevidence:
                "No GPS receiver or internal flash logging mentioned in product specifications.",
              basis: "inferred",
            },
          ],
        },
      ]
    : [
        {
          id: "cand_demo_1",
          patentNumber: "US-DEMO-3011904-B2",
          productId,
          title: "Smart Metered-Dose Inhaler Monitoring Cap (Fictional)",
          jurisdiction: "US",
          grantStatus: "granted",
          priorityDate: "2019-08-14",
          relevantDisclosureDate: "2021-02-18",
          relevantDisclosureVerified: true,
          grantDate: "2022-10-25",
          claimNumber: "1",
          claimText: sources[1].excerpt,
          productScore: 86,
          featureScore: 89,
          featureId: "feat_1",
          assessmentReason:
            "High alignment on optical plume actuation detection, inspiratory airflow pressure sensing, and wireless dose sync.",
          elements: [
            {
              id: "el_1_1",
              text: "an optical emitter and photodetector positioned adjacent a discharge path to detect aerosol plume actuation",
              finding: "supported",
              featureId: "feat_1",
              implementation: "Optical plume-actuation sensing module",
              quote:
                "featuring optical plume-actuation sensing, differential pressure inhalation flow measurement",
              sourceId: "src_declared_brief",
              locator: "User Brief",
              rationale:
                "Concept brief explicitly declares optical plume-actuation sensing.",
              counterevidence: "",
              basis: "declared",
            },
            {
              id: "el_1_2",
              text: "a pressure transducer measuring inspiratory airflow through an airway channel",
              finding: "supported",
              featureId: "feat_2",
              implementation: "Differential pressure flow sensor",
              quote:
                "differential pressure inhalation flow measurement, low-power Bluetooth mobile sync",
              sourceId: "src_declared_brief",
              locator: "User Brief",
              rationale:
                "Concept includes differential pressure measurement of inhalation airflow.",
              counterevidence: "",
              basis: "declared",
            },
            {
              id: "el_1_3",
              text: "a wireless transceiver transmitting dose timestamps to an external computing device",
              finding: "inferred",
              featureId: "feat_4",
              implementation: "BLE mobile sync",
              quote:
                "low-power Bluetooth mobile sync, haptic dose-reminder vibration",
              sourceId: "src_declared_brief",
              locator: "User Brief",
              rationale:
                "Low-power Bluetooth mobile sync implies wireless transmission of logged dose data.",
              counterevidence: "",
              basis: "inferred",
            },
          ],
        },
        {
          id: "cand_demo_2",
          patentNumber: "US-DEMO-4045512-B2",
          productId,
          title: "Acoustic Breath-Actuated Mechanical Dispenser (Fictional)",
          jurisdiction: "US",
          grantStatus: "granted",
          priorityDate: "2018-04-03",
          relevantDisclosureDate: "2019-10-10",
          relevantDisclosureVerified: true,
          grantDate: "2021-01-19",
          claimNumber: "1",
          claimText: sources[2].excerpt,
          productScore: 32,
          featureScore: 28,
          featureId: "feat_2",
          assessmentReason:
            "Weak match: relies on acoustic microphone, mechanical dial wheel, and passive NFC instead of optical/pressure/BLE.",
          elements: [
            {
              id: "el_2_1",
              text: "an acoustic microphone capturing airflow turbulence noise",
              finding: "contradicted",
              featureId: "feat_2",
              implementation:
                "Uses differential pressure instead of microphone",
              quote:
                "differential pressure inhalation flow measurement, low-power Bluetooth mobile sync",
              sourceId: "src_declared_brief",
              locator: "User Brief",
              rationale:
                "Concept specifies differential pressure sensing rather than acoustic turbulence capture.",
              counterevidence:
                "No acoustic microphone is present in the concept brief.",
              basis: "declared",
            },
          ],
        },
      ];

  return {
    id: `ws_demo_${kind}_${crypto.randomUUID().slice(0, 8)}`,
    label: input.product,
    fictional: true,
    createdAt: new Date().toISOString(),
    products: [
      {
        id: productId,
        name: input.product,
        version: input.version,
        url: input.url,
        kind: input.productKind,
        features,
      },
    ],
    candidates,
    sources,
    automation: {
      input,
      model: "fictional-demo",
      provider: "demo",
      completedAt: new Date().toISOString(),
    },
  };
}
