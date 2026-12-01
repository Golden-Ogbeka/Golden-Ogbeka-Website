import Image, { StaticImageData } from 'next/image';
import React from 'react';
import { useTranslation } from 'next-i18next/pages';

function EducationCard({
	education,
	index,
}: {
	education: {
		degree: string;
		institution: string;
		date: string;
		institutionLink?: string;
	};
	index: number;
}) {
	const { t } = useTranslation(['common', 'certifications']);
	return (
		<div className='flex flex-col gap-3'>
			<div className='flex flex-row flex-wrap items-center justify-between gap-3'>
				<h3 className='text-xl sm:text-2xl dark:text-white'>{t(`certifications:education.${index}.degree`, education.degree)}</h3>
				<span className='dark:text-[#C4C4C4]'>{education.date}</span>
			</div>

			{education.institutionLink ? (
				<a
					href={education.institutionLink}
					className='flex flex-row items-center gap-3 dark:text-lightSecondary text-secondary'
					target='_blank'
					rel='noreferrer'
				>
					{t(`certifications:education.${index}.institution`, education.institution)}
				</a>
			) : (
				<span className='flex flex-row items-center gap-3 dark:text-lightSecondary text-secondary'>
					{t(`certifications:education.${index}.institution`, education.institution)}
				</span>
			)}
		</div>
	);
}

export default EducationCard;
