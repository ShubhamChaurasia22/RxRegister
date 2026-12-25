"use client";

import React from "react";
import { StorefrontRenderer } from "./StorefrontRenderer";
import type { PublicStorefrontPayload, StorefrontPageId } from "@/lib/types";

interface StorefrontSubpageProps {
  data: PublicStorefrontPayload;
  page: StorefrontPageId;
}

export function StorefrontSubpage({ data, page }: StorefrontSubpageProps) {
  return <StorefrontRenderer data={data} activePage={page} />;
}
