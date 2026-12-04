---
section: "Where the Justices Land"
# No intro paragraphs: the team decided the scale + the full table carry this section.
# Spectrum: position 0 = broad officer discretion, 100 = warrant + probable cause (order confirmed by the team; positions are visual only).
# Each marker's bubble shows that justice's "Required standard" cell from the table below (keep them identical).
spectrum:
  leftLabel: "Officer discretion"
  rightLabel: "Warrant + probable cause"
  justices:
    - slug: "macintyre-hobbes"
      position: 12
    - slug: "bentham-mill"
      position: 28
    - slug: "sudarsanam"
      position: 62
    - slug: "kodakandla"
      position: 74
    - slug: "anaja"
      position: 92
# The team's comparison table ("The Frameworks, Side by Side"), word for word.
# Only change: a closing period added to the three cells that lacked one (logged in README).
matrix:
  rows:
    - "Core value"
    - "What the government owes the individual"
    - "What the individual owes the community"
    - "Does the evidence justify the search?"
    - "Required standard for a forensic search"
    - "Strongest objection"
  # Row index of the yes/no row and of the standard row (used for stamps and for the scale bubbles).
  verdictRow: 3
  standardRow: 4
  cells:
    anaja:
      - "Dignity, shared responsibility, democratic voice, and institutional accountability."
      - "Protection of individual dignity, constitutional rights, and meaningful safeguards against abuses of institutional power."
      - "Fulfilling civic responsibilities, respecting others’ rights, and participating in decisions affecting the broader community."
      - "No"
      - "Warrant supported by probable cause, absent a recognized exception. Forensic searches require judicial authorization due to the level of exposure."
      - "Utilitarian who argues that broad government discretion maximizes collective welfare by preventing criminal activity and protecting public safety."
    kodakandla:
      - "Rights to dignity, opportunity, and protection, as well as ethical responsibility to others and epistemic humility."
      - "Dignity, meaningful opportunity, equal protection, and safeguards against arbitrary government power."
      - "Contributing to the well-being of society by holding institutions accountable and considering how individual actions affect others and their opportunity, dignity, and protection."
      - "No"
      - "Individualized suspicion and sufficient, articulable justification proportionate to the extraordinary scope and intrusiveness of a forensic examination."
      - "Utilitarian who argues that individual privacy and autonomy may be restricted when doing so maximizes overall social welfare and protects collective security."
    sudarsanam:
      - "Categorical rights to life, meaningful opportunity, and participation in society."
      - "Protection of categorical rights and resources to meaningfully exercise freedom."
      - "Obeying legitimate laws that help maintain government protection, given these laws do not infringe upon categorical rights."
      - "No"
      - "Individualized suspicion connected to protecting categorical rights or fulfilling a reciprocal obligation."
      - "Communitarian who argues that membership in a political community obligates citizens to obey US laws and submit to border policy."
    bentham-mill:
      - "Maximization of collective welfare, prevention of harm, and overall social utility."
      - "Protection of public safety while accounting for individual privacy, unless obstructing collective security."
      - "Cooperation with legitimate government enforcement to preserve collective security and welfare."
      - "Yes"
      - "Flexible standard allowing reasonable officer discretion, balanced by independent oversight and safeguards against abuse."
      - "Egalitarian who argues that categorical individual rights and protections must constrain government power, regardless of beneficial outcomes."
    macintyre-hobbes:
      - "Collective security, social stability, and the individual’s obligation to prioritize the welfare of the political community."
      - "Protection and security through strong institutions empowered to preserve the safety and stability of the community."
      - "Obedience to legitimate authority and willingness to accept restrictions on individual liberty for collective security."
      - "Yes"
      - "Broad officer discretion with limits on scope, duration and use, plus oversight for forensic searches when deemed relevant to border security, without prior judicial judgements."
      - "A rights-based perspective arguing that individual constitutional protections cannot be subordinated to collective security or presumed consent to government authority."
---
