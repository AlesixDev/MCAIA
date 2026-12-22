"use client";

import { useEffect, useState } from "react";

import { Animation, ProjectSummary, Rig, api } from "@/lib/api";
import { Example, exampleAnimations } from "@/lib/examples";

export type Source =
  | { kind: "project"; id: string; name: string; project: ProjectSummary }
  | { kind: "example"; id: string; name: string; example: Example };

type Loaded = { rig: Rig; animations: Animation[] };

const cache = new Map<string, Promise<Loaded>>();

export function projectSource(project: ProjectSummary): Source {
  return { kind: "project", id: project.id, name: project.name, project };
}

export function exampleSource(example: Example): Source {
  return { kind: "example", id: example.id, name: example.name, example };
}

async function request(kind: Source["kind"], id: string): Promise<Loaded> {
  if (kind === "example") {
    return { rig: await api.exampleRig(id), animations: exampleAnimations };
  }

  const result = await api.project(id);

  return { rig: result.rig, animations: result.animations ?? [] };
}

function load(key: string, kind: Source["kind"], id: string) {
  const cached = cache.get(key);

  if (cached) {
    return cached;
  }

  const pending = request(kind, id);

  cache.set(key, pending);
  pending.catch(() => cache.delete(key));

  return pending;
}

// The rig and animations of a creature, reloaded when its model changes.
export function useCreature(source: Source) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const { kind, id } = source;
  const version =
    source.kind === "project"
      ? `${source.project.updated_at}:${source.project.animations.join()}`
      : "";
  const key = `${kind}:${id}:${version}`;

  useEffect(() => {
    let current = true;

    load(key, kind, id)
      .then((result) => {
        if (current) {
          setLoaded(result);
        }
      })
      .catch(() => {});

    return () => {
      current = false;
    };
  }, [id, key, kind]);

  return loaded;
}
