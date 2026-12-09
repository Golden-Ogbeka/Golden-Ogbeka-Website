import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'next-i18next/pages';
import { ProjectType } from '../../../data/Projects';
import { trackEvent } from '../../../utils/analytics';
import ListingToolbar, { ListingView } from '../../reusable/ListingToolbar/ListingToolbar';
import PreviewIndexList from '../../reusable/PreviewIndexList/PreviewIndexList';
import ProjectCard, { projectThumb } from './ProjectCard';
import { matchesQuery } from '../../../utils/text';

const VIEW_KEY = 'projects-view';
/**
 * Filter chips, most significant first: core frameworks, languages and platforms that
 * define a project, not supporting libraries (Axios, Formik...). A chip shows only if
 * at least one project uses that technology.
 */
const FILTER_TOOLS = ['React', 'Next.js', 'TypeScript', 'React Native', 'Redux Toolkit', 'GraphQL', 'Tailwind CSS', 'Express', 'Vue'];

/** Filterable project listing: card grid (default) or an editorial index with hover previews. */
export default function ProjectsExplorer({ projects }: { projects: ProjectType[] }) {
  const { t } = useTranslation(['common', 'projects']);
  const [view, setView] = useState<ListingView>('grid');
  const [tool, setTool] = useState<string>('');
  const [query, setQuery] = useState('');

  // Remember the visitor's preferred view (convenience only).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(VIEW_KEY);
      if (saved === 'index' || saved === 'grid') setView(saved);
    } catch {
      /* storage unavailable */
    }
  }, []);
  const chooseView = (v: ListingView) => {
    setView(v);
    trackEvent('click', 'projects_view', v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* storage unavailable */
    }
  };

  const tools = useMemo(() => FILTER_TOOLS.filter((name) => projects.some((p) => p.coreTools.includes(name))), [projects]);

  const visible = useMemo(
    () =>
      projects.filter(
        (p) =>
          (!tool || p.coreTools.includes(tool)) &&
          matchesQuery(query, [
            t(`projects:project.${p.slug}.title`, p.title),
            t(`projects:project.${p.slug}.description`, p.description),
            p.title,
            ...p.coreTools,
          ])
      ),
    [projects, tool, query, t]
  );
  const titleOf = (p: ProjectType) => t(`projects:project.${p.slug}.title`, p.title);

  return (
    <div>
      <ListingToolbar
        filterLabel={t('projects:filterLabel')}
        options={[{ value: '', label: t('projects:filterAll') }, ...tools.map((name) => ({ value: name, label: name }))]}
        active={tool}
        onFilter={(value) => {
          setTool(value);
          trackEvent('click', 'projects_filter', value || 'all');
        }}
        view={view}
        onView={chooseView}
        viewGroupLabel={t('projects:viewLabel')}
        gridLabel={t('projects:viewGrid')}
        indexLabel={t('projects:viewIndex')}
        resultText={t('projects:count', { count: visible.length })}
        search={{
          id: 'projects-search',
          value: query,
          onChange: setQuery,
          label: t('projects:searchLabel'),
          placeholder: t('projects:searchPlaceholder'),
          clearLabel: t('projects:searchClear'),
        }}
      />

      {view === 'index' ? (
        <PreviewIndexList
          items={visible.map((project) => ({
            key: project.slug,
            href: `/projects/${project.slug}`,
            title: titleOf(project),
            meta: project.coreTools.slice(0, 3).join(' · '),
            image: projectThumb(project),
            onClick: () => trackEvent('click', 'project_card', project.title),
          }))}
        />
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
          {visible.map((project, index) => (
            <ProjectCard key={project.slug} project={project} index={index} />
          ))}
        </div>
      )}

      {visible.length === 0 && <p className='py-16 text-center text-zinc-500 dark:text-zinc-400'>{query.trim() ? t('projects:searchNoResults') : t('projects:noResults')}</p>}
    </div>
  );
}
