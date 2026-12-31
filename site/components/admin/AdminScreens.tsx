"use client";
import { notFound, usePathname } from "next/navigation";
import { lazy, Suspense, useEffect, useState } from "react";
import { adminPath } from "@/constants/adminPath";
import { Loading } from "./Loading";
import { PageList } from "./PageList";

const loadAnnouncements = () => import("./AnnouncementList").then((module) => ({ default: module.AnnouncementList }));
const loadColors = () => import("./ColorSettings").then((module) => ({ default: module.ColorSettings }));
const loadImages = () => import("./screens/ImagesScreen").then((module) => ({ default: module.ImagesScreen }));
const loadLayout = () => import("./LayoutEditor").then((module) => ({ default: module.LayoutEditor }));
const loadMaster = () => import("./screens/MasterScreen").then((module) => ({ default: module.MasterScreen }));
const loadNote = () => import("./screens/NoteScreen").then((module) => ({ default: module.NoteScreen }));
const loadNotes = () => import("./screens/NotesScreen").then((module) => ({ default: module.NotesScreen }));
const loadPage = () => import("./PageEditor").then((module) => ({ default: module.PageEditor }));
const loadProject = () => import("./ProjectEditor").then((module) => ({ default: module.ProjectEditor }));
const loadProjects = () => import("./ProjectList").then((module) => ({ default: module.ProjectList }));
const loadSeasons = () => import("./SeasonSettings").then((module) => ({ default: module.SeasonSettings }));
const loadStats = () => import("./screens/StatsScreen").then((module) => ({ default: module.StatsScreen }));
const loadSeo = () => import("./SeoEditor").then((module) => ({ default: module.SeoEditor }));

const loadAll = [
  loadProjects,
  loadAnnouncements,
  loadNotes,
  loadLayout,
  loadMaster,
  loadImages,
  loadColors,
  loadSeasons,
  loadSeo,
  loadStats,
  loadPage,
  loadProject,
  loadNote,
];

const AnnouncementsScreen = lazy(loadAnnouncements);
const ColorsScreen = lazy(loadColors);
const ImagesScreen = lazy(loadImages);
const LayoutScreen = lazy(loadLayout);
const MasterScreen = lazy(loadMaster);
const NoteScreen = lazy(loadNote);
const NotesScreen = lazy(loadNotes);
const PageScreen = lazy(loadPage);
const ProjectScreen = lazy(loadProject);
const ProjectsScreen = lazy(loadProjects);
const SeasonsScreen = lazy(loadSeasons);
const SeoScreen = lazy(loadSeo);
const StatsScreen = lazy(loadStats);

type AdminScreensProps = { savedCvDay?: string; live: boolean };

export function AdminScreens({ savedCvDay, live }: AdminScreensProps) {
  const [cvDay, setCvDay] = useState(savedCvDay);
  const pathname = usePathname();
  // /notes/ is a list, /notes/<slug>/ one of it
  const [screen = "", id = ""] = pathname.slice(adminPath.length).split("/");

  // The code of the other screens comes in behind the first one, so a click does not wait for it
  useEffect(() => {
    for (const load of loadAll) load();
  }, []);

  const findScreen = () => {
    switch (screen) {
      case "":
        return <PageList />;
      case "pages":
        return <PageScreen key={id} id={id} />;
      case "projects":
        return id ? <ProjectScreen key={id} name={id} /> : <ProjectsScreen />;
      case "announcements":
        return <AnnouncementsScreen />;
      case "notes":
        return id ? <NoteScreen key={id} slug={id} /> : <NotesScreen />;
      case "layout":
        return <LayoutScreen />;
      case "master":
        return <MasterScreen type={id || "links"} cvDay={cvDay} setCvDay={setCvDay} />;
      case "images":
        return <ImagesScreen />;
      case "colors":
        return <ColorsScreen />;
      case "seasons":
        return <SeasonsScreen />;
      case "seo":
        return <SeoScreen live={live} />;
      case "stats":
        return <StatsScreen />;
      default:
        return notFound();
    }
  };

  return <Suspense fallback={<Loading />}>{findScreen()}</Suspense>;
}
