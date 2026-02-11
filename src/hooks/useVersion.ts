"use client";

import { useState } from "react";
import type { UniswapVersion } from "@/lib/versions";

export function useVersion(initial: UniswapVersion = "v2") {
  return useState<UniswapVersion>(initial);
}
