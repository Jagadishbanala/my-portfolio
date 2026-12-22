// The words inside the 3D world. Edit them here, save, and open the page again.
// The text on the cards (skills, tools, contact and so on) is in index.html, next to this file.
(() => {

const skill = (title, image) => ({ title, image: `${image}.webp`, imageMini: `${image}.webp`, link: 'See all my skills', panel: 'skills' })

window.WORLD_CONTENT = {

  // The road of years. The coloured lines on the ground are part of the 3D model,
  // so change the text freely, but leave x, z and size as they are.
  career: {
    length: 17,
    // How far along the road each year starts
    years: [ [ 0, 2015 ], [ 3.4, 2020 ], [ 5.2, 2023 ], [ 9.5, 2024 ], [ 11.4, 2025 ], [ 13.2, 2026 ], [ 17, 2026.99 ], ],
    lines: [
      { x: 1.22, z: 0, size: 3.1, hasEnd: true, color: 'blue', text: [ 'DIPLOMA, ECE', 'SBTET', 'JUN 2015 TO DEC 2019' ] },
      { x: 3.21, z: -3.9, size: 5.5, hasEnd: true, color: 'blue', text: [ 'B.TECH, ECE', 'MALLA REDDY COLLEGE', 'OCT 2020 TO NOV 2023' ] },
      { x: 1.22, z: -5.3, size: 1.1, hasEnd: true, color: 'green', lift: 1, text: [ 'UI/UX DESIGN COURSE', 'ELEARN INFOTECH', 'JAN TO MAR 2023' ] },
      { x: 1.22, z: -7.1, size: 1.2, hasEnd: true, color: 'orange', lift: 1, text: [ 'ENUT TECHNOLOGIES', 'UI/UX DESIGNER', 'MAR TO AUG 2023' ] },
      { x: 1.22, z: -9.1, size: 1.9, hasEnd: true, color: 'orange', lift: 1, text: [ 'MTOUCH LABS', 'UI/UX DESIGNER', 'SEPT 2023 TO DEC 2024' ] },
      { x: 1.22, z: -11.8, size: 5.2, hasEnd: false, color: 'purple', lift: 1, text: [ 'UMM DIGITAL', 'SENIOR UI/UX DESIGNER', 'JAN 2025 TO NOW' ] },
      { x: 3.21, z: -13.6, size: 1.8, hasEnd: true, color: 'purple', text: [ 'ELIXIR GLOBAL', 'THROUGH UMM DIGITAL', 'APR TO SEPT 2026' ] },
  ],
  },

  // The boards in the project area. The pictures are inside world-files.js.
  projects: [
    { title: 'Voicelet.AI', titleSmall: 'Voicelet.AI', url: 'https://voicelet.ai/', link: 'voicelet.ai', attributes: { role: [ 'Website and', 'branding deck' ], with: 'Figma' }, images: [ 'voicelet-1.webp', 'voicelet-2.webp', 'voicelet-3.webp' ] },
    { title: 'Licuido', titleSmall: 'Licuido', url: 'https://licuido.io/', link: 'licuido.io', attributes: { role: 'Website', with: 'Figma' }, images: [ 'licuido-1.webp', 'licuido-2.webp', 'licuido-3.webp' ] },
    { title: 'Shounya Steward', titleSmall: [ 'Shounya', 'Steward' ], url: 'https://www.gridsteward.com/', link: 'gridsteward.com', attributes: { role: 'Website', with: [ 'Figma and', 'Illustrator' ] }, images: [ 'steward-1.webp', 'steward-3.webp' ] },
    { title: 'ENDA', titleSmall: 'ENDA', url: 'https://www.endasportswear.com/', link: 'endasportswear.com', attributes: { role: [ 'Website and', 'blog posts' ], with: 'Figma' }, images: [ 'enda-1.webp', 'enda-2.webp' ] },
    { title: 'NVH Studios', titleSmall: [ 'NVH', 'Studios' ], url: 'https://umm.digital/casestudies/nvh-studios/', link: 'See the case study', attributes: { role: 'Website', with: 'Figma' }, images: [ 'nvh-1.webp', 'nvh-3.webp' ] },
    { title: 'Storytrails', titleSmall: 'Storytrails', url: 'https://storytrails.in/', link: 'storytrails.in', attributes: { role: 'Website', with: 'Figma' }, images: [ 'storytrails-1.webp', 'storytrails-2.webp' ] },
    { title: 'Agnikul Cosmos', titleSmall: [ 'Agnikul', 'Cosmos' ], url: 'https://agnikul.in/', link: 'agnikul.in', attributes: { role: 'Website', with: 'Figma' }, images: [ 'agnikul-1.webp', 'agnikul-2.webp', 'agnikul-3.webp' ] },
    { title: 'KloneME', titleSmall: 'KloneME', url: 'https://kloneme.ai/', link: 'kloneme.ai', attributes: { role: [ 'Website', 'and app' ], with: 'Figma' }, images: [ 'kloneme-1.webp', 'kloneme-2.webp' ] },
    { title: 'All projects', titleSmall: [ 'All', 'projects' ], panel: 'all', link: 'See the full list', attributes: { role: [ 'Websites, apps', 'and brands' ], with: [ 'Figma and', 'Adobe apps' ] }, images: [ 'all.webp' ] },
],

  // The skills wall. panel is the card that opens.
  lab: [
    skill('UX strategy', 'strategy'),
    skill('User research', 'research'),
    skill('Information architecture', 'architecture'),
    skill('User flows', 'flows'),
    skill('Prototyping', 'prototyping'),
    skill('Interaction design', 'interaction'),
    skill('Design systems', 'systems'),
    { title: 'Design tools', image: 'design-tools.webp', imageMini: 'design-tools.webp', link: 'See all my tools', panel: 'tools' },
    { title: 'AI tools', image: 'ai-tools.webp', imageMini: 'ai-tools.webp', link: 'See all my tools', panel: 'tools' },
],

  // The four stands in the contact area. slot is the place on the half circle, 0 to 7.
  social: [
    { name: '+91 83095 73125', panel: 'contact', slot: 2, align: 'right' },
    { name: 'Email', panel: 'contact', slot: 3, align: 'right' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/banala-a-jagadish', slot: 4, align: 'left' },
    { name: 'Resume', url: '../assets/Jagadish_Banala_UI_UX_Designer_Resume.pdf', slot: 5, align: 'left' },
],
}

})()
