"use client";

/*
 * Snapzen - A client-side AI background remover and image toolkit
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { useBatchJobs } from "./useBatchJobs";
import { useBatchSettings } from "./useBatchSettings";
import { useBatchZip } from "./useBatchZip";

// Page er jonno shob ekshathe: settings + jobs + zip
export function useBatchEditor() {
  const settings = useBatchSettings();
  const batch = useBatchJobs();
  const zip = useBatchZip(batch.jobs);

  const process = () => batch.runBatch(settings.buildConfig());

  return { settings, batch, zip, process };
}

export type BatchEditor = ReturnType<typeof useBatchEditor>;
