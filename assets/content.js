/* Site content shared by index.html and phone.html: papers, links and the bio.
   Edit here once and both versions pick it up. Loaded as a classic script, so these
   top-level consts are visible to the page scripts that come after it. */
/* Papers, newest first. The first ten match Google Scholar; the last two (pinn, nano) are
   older reports that aren't on Scholar. `img` (optional) is the picture on the paper's card. */
const PAPERS = [
  {
    id: "nir", file: "4d_neural_fields.pdf", img: "assets/NIR.gif", thumb: "assets/thumb_nir.jpg", year: 2027, venue: "Advanced Engineering Informatics",
    title: "Regularized interpolation in 4D neural fields optimizes geometric fidelity in 3D printing",
    authors: "<u>Christos Margadji</u>, Andi Kuswoyo, Sebastian W. Pattinson",
    links: [["Article", "https://doi.org/10.1016/j.aei.2026.105195"], ["arXiv", "https://arxiv.org/abs/2502.01517"], ["Code", "https://github.com/cam-cambridge/4D-neural-fields-optimise-3D-printing"]],
    abstract: "While additive manufacturing (AM) enables unprecedented design freedom, process-induced geometric defects often limit its use in high-precision applications. Consequently, the ability to predict and correct these deviations by dynamically adjusting process parameters remains a critical challenge often necessitating extensive manual iteration, particularly given that current machine learning approaches fail to model the continuous causal link between specific settings and resulting spatial deviations. To address this, we leverage a coordinate-based neural field trained on computed tomography (CT) scans of parts printed under varied process settings, augmented with a Jacobian-based regularization that constrains sensitivity to process parameters and promotes physically consistent geometric changes. By treating this neural field as a differentiable “world model”, we perform data-driven inverse optimization to derive ideal process settings tailored to specific local and global geometric requirements. Experimental validation demonstrates that applying these optimized parameters significantly enhances the fidelity of as-built components, effectively bridging the gap between digital design and physical output while minimizing material waste.",
  },
  {
    id: "inr2action", file: "inr2action.pdf", year: 2026, venue: "arXiv preprint",
    title: "inr2action: Encoding Robot Episodes as Neural Implicit Representations for Recall and Action",
    authors: "Leann Alhashishi, <u>Christos Margadji</u>, Sebastian W. Pattinson",
    links: [["arXiv", "https://arxiv.org/abs/2610.28882"]],
    abstract: "Long-horizon robotic operation requires memory that scales with essential information rather than execution time. We present a parameter-space memory framework where each episode is stored as a separable object. A neural implicit representation is fitted to episode video from a shared, meta-learned initialization; the resulting weight delta constitutes the memory. Crucially, this delta remains a fixed size regardless of whether the episode spans a hundred or a hundred thousand frames. A learned projector maps the weight delta into token embeddings, conditioning a language model for question answering and a decoder for joint command regression, without frame retrieval at query time. On RoboMME, the language model exceeds chance across all question types, and the decoder achieves a mean R² of 0.51. Replacing the delta with matched noise drops performance by 11.4 points, while random-origin weights are non-decodable, proving the meta-learned initialization is essential for embedding episode content. By representing individual experiences as fixed-size weight deltas in a common parameter space, this approach decouples memory cost from time horizon and provides a basis for scalable streaming memory.",
  },
  {
    id: "cipher", file: "hybrid_reasoning_cipher.pdf", year: 2026, venue: "Nature Communications",
    title: "Hybrid reasoning for perception, explanation, and autonomous action in manufacturing",
    authors: "<u>Christos Margadji</u>, Sebastian W. Pattinson",
    links: [["Article", "https://www.nature.com/articles/s41467-026-72378-9"]],
    abstract: "Industrial processes must operate robustly in unpredictable environments, where errors are costly and difficult to detect. AI-based control systems offer a path forward but typically rely on large, labeled datasets, limiting their generalization to variable, data-scarce settings. Foundation models promise broader reasoning and knowledge integration yet struggle to deliver the quantitative precision required in engineering. Here, we introduce Control and Interpretation of Production via Hybrid Expertise and Reasoning (CIPHER): a systems-level vision-language-action (VLA) framework designed for industrial perception, explanation and control. CIPHER integrates a process expert for quantitative characterization of system states with retrieval-augmented reasoning grounded in process physics and knowledge. This hybrid design enables strong generalization to out-of-distribution tasks, allowing the agent to interpret textual or visual inputs, explain its decisions, and autonomously generate precise machine instructions without explicit supervision. In this work, CIPHER is deployed within multiple manufacturing systems, demonstrating precise, context-aware, and transparent control, with potential for deployment in real industrial environments.",
  },
  {
    id: "lcp", file: "lcp_meso_textures.pdf", year: 2026, venue: "Advanced Functional Materials",
    title: "Viscoelasticity-Induced Controllable Periodic Meso-Textures of Liquid Crystal Polymers in Additive Manufacturing",
    authors: "Miaomiao Zou, Jiongyi Yan, Dick F. Firdaus, Amy Jin, Jiaxuan Li, Shushan Wang, Ran Chen, Xudong Tao, Zehao Ji, Yi Liu, Zichen Wang, <u>Christos Margadji</u>, Mark Kotter, J. Axel Zeitler, George G. Malliaras, Ronan Daly, Andrew Gleadall, Sebastian W. Pattinson",
    links: [["Article", "https://doi.org/10.1002/adfm.202521254"]],
    abstract: "Liquid crystalline polymers (LCPs) are nematic polymers composed of rod-like molecular segments that self-assemble into anisotropic alignment at melt. In material extrusion additive manufacturing, this molecular ordering significantly enhances tensile properties along the printing direction, which is seldom observed in conventional polymers. In this work, we investigate the formation of viscoelasticity-driven periodic meso-scale textures during LCP printing, and demonstrate their tunability through control of processing parameters. These textures emerge spontaneously without the need for complex toolpath design, driven by the intrinsic anisotropy of the material. Although this anisotropy can hinder interlayer adhesion, we show that natural cooling improves bonding between layers and increases puncture energy absorption. Beyond structural advantages, the resulting controllable textures offer functional utility: they enable terahertz wave manipulation for photonic devices and the regulation of nerve cell alignment, opening new possibilities for biomedical implants and multifunctional printed systems.",
  },
  {
    id: "xct", file: "metal_fff_xct.pdf", year: 2026, venue: "Procedia CIRP",
    title: "Characterisation of Geometric Accuracy in Metal Fused Filament Fabricated Parts Using X-ray Computed Tomography",
    authors: "Roham Sadeghi Tabar, Andi Kuswoyo, <u>Christos Margadji</u>, Sebastian W. Pattinson",
    links: [["Article", "https://doi.org/10.1016/j.procir.2025.09.045"]],
    abstract: "This work presents a methodology for quantifying geometric deviations in metal parts fabricated via Fused Filament Fabrication (FFF) using Ultrafuse 316L stainless steel filament. A blade-shaped geometry is selected as a representative case and analysed before and after sintering using high-resolution X-ray computed tomography (XCT). The XCT data are aligned to nominal and scaled geometries to assess deviations introduced during each manufacturing stage. In parallel, a thermo-mechanical sintering simulation is performed to predict shrinkage and deformation. Comparison between simulated results and XCT data reveals location-dependent discrepancies, with deformation at critical regions exceeding 2 mm and simulation errors ranging from 0.5 to 2 mm. The study highlights the limitations of standard shrinkage scaling and demonstrates the value of XCT-based characterisation in validating and improving predictive models for metal FFF. The proposed approach provides a foundation for model-informed design and process compensation strategies in sintering-based additive manufacturing.",
  },
  {
    id: "idfra", file: "idfra.pdf", year: 2026, venue: "ICRA 2026",
    title: "IDfRA: Self-Verification for Iterative Design in Robotic Assembly",
    authors: "Nishka Khendry, <u>Christos Margadji</u>, Sebastian W. Pattinson",
    links: [["arXiv", "https://arxiv.org/abs/2509.16998"]],
    abstract: "Design for Robotic Assembly (DfRA) remains largely dependent on manual planning and heuristic simulation, limiting scalability and robustness in complex industrial settings. Although large language models (LLMs) show promise for semantic reasoning and task planning, most approaches remain tightly coupled to pre-built simulators that assume an accurate world model. We introduce Iterative Design for Robotic Assembly (IDfRA), a closed-loop framework that combines an LLM for plan generation with a vision-language model (VLM) for execution assessment. Given a target structure and a partial environmental signature, the LLM proposes an assembly plan, the robot executes it once at test time, and the VLM evaluates the resulting state to provide feedback for replanning. Through this iterative planning-execution-verification loop, the system progressively improves semantic fidelity and physical feasibility. Crucially, IDfRA does not require an accurate a priori world model before deployment. Instead, physical constraints are discovered online through interaction, enabling adaptation to under-specified environments. Empirical evaluation demonstrates that IDfRA attains 73.3% top-1 accuracy in semantic recognisability, surpassing the baseline on this metric. Moreover, the resulting assembly plans exhibit robust physical feasibility, achieving an overall 86.9% construction success rate, with design quality improving across iterations, albeit not always monotonically. Pairwise human evaluation further corroborates the advantages of IDfRA relative to alternative approaches. By integrating self-verification with context-aware adaptation, the framework evidences strong potential for deployment in unstructured manufacturing scenarios.",
  },
  {
    id: "vacuum", file: "vacuum_thermoforming.pdf", year: 2025, venue: "arXiv preprint",
    title: "Intelligent Vacuum Thermoforming Process",
    authors: "Andi Kuswoyo, <u>Christos Margadji</u>, Sebastian W. Pattinson",
    links: [["arXiv", "https://arxiv.org/abs/2509.13250"]],
    abstract: "Ensuring consistent quality in vacuum thermoforming presents challenges due to variations in material properties and tooling configurations. This research introduces a vision-based quality control system to predict and optimise process parameters, thereby enhancing part quality with minimal data requirements. A comprehensive dataset was developed using visual data from vacuum-formed samples subjected to various process parameters, supplemented by image augmentation techniques to improve model training. A k-Nearest Neighbour algorithm was subsequently employed to identify adjustments needed in process parameters by mapping low-quality parts to their high-quality counterparts. The model exhibited strong performance in adjusting heating power, heating time, and vacuum time to reduce defects and improve production efficiency.",
  },
  {
    id: "hig", file: "graph_conditioned_diffusion.pdf", img: "assets/hig.png", year: 2025, venue: "arXiv preprint",
    title: "Heterogeneous Image GNN: Graph-Conditioned Diffusion for Image Synthesis",
    authors: "Rupert Menneer, <u>Christos Margadji</u>, Sebastian W. Pattinson",
    links: [["arXiv", "https://arxiv.org/abs/2502.01309"]],
    abstract: "We introduce a novel method for conditioning diffusion-based image synthesis models with heterogeneous graph data. Existing approaches typically incorporate conditioning variables directly into model architectures, either through cross-attention layers that attend to text latents or image concatenation that spatially restrict generation. However, these methods struggle to handle complex scenarios involving diverse, relational conditioning variables, which are more naturally represented as unstructured graphs. This paper presents Heterogeneous Image Graphs (HIG), a novel representation that models conditioning variables and target images as two interconnected graphs, enabling efficient handling of variable-length conditioning inputs and their relationships. We also propose a magnitude-preserving GNN that integrates the HIG into the existing EDM2 diffusion model using a ControlNet approach. Our approach improves upon the SOTA on a variety of conditioning inputs for the COCO-stuff and Visual Genome datasets, and showcases the ability to condition on graph attributes and relationships represented by edges in the HIG.",
  },
  {
    id: "shear", file: "shear_stiffening_composites.pdf", year: 2024, venue: "Applied Materials Today",
    title: "Elastic shear-stiffening composites with locally tunable mechanics for protection and damping",
    authors: "Miaomiao Zou, Hongye Guo, Qicheng Zhang, Huijiang Wang, Zehao Ji, <u>Christos Margadji</u>, Kerr Samson, Andi Kuswoyo, Fabrizio Scarpa, Mohand Saed, Sebastian W. Pattinson",
    links: [["Article", "https://doi.org/10.1016/j.apmt.2024.102396"]],
    abstract: "Shear-stiffening gels are flexible materials whose modulus is significantly increased upon rapid impact. They have applications in protective and other devices but are generally limited by difficult processability and poor shape retention. Here we demonstrate a simple and scalable process for making elastic shear-stiffening composites with locally controllable and complex geometries. We construct elastic shear-stiffening composites combining mechanical integrity with shear-stiffening behaviour and elasticity. Shear-stiffening gels were 3D-printed as thin fibres with interstitial spaces filled with polydimethylsiloxane elastomer to hold the gels in place. The composite exhibits strong impact-resistance and shape recovery, which may be due to synergistic energy absorption and dissipation at the composite interface, as well as to the elastomer architecture. Composite mechanics can also be locally modulated by tuning the infill percentages to selectively vary part stiffness and therefore aid motion and wearer comfort. Similarly, a composite hinge exhibits excellent damping, shown in a robotic demonstration.",
  },
  {
    id: "iter", file: "iterative_learning.pdf", img: "assets/p1.jpg", year: 2024, venue: "Additive Manufacturing",
    title: "Iterative learning for efficient additive mass production",
    authors: "<u>Christos Margadji</u>, Douglas Brion, Sebastian Pattinson",
    links: [["Article", "https://www.sciencedirect.com/science/article/pii/S2214860424003178"], ["PDF", "assets/papers/Iterative_learning for_efficient_additive_mass_production.pdf"]],
    abstract: "Material extrusion could enable on-demand production of complex and personalized parts but is limited by low reliability, particularly in higher-volume production. Machine learning-based methods may enhance reliability, but are often themselves insufficiently reliable for use in production. Foundation artificial intelligence models have enabled significant improvements in performance across many tasks. Here, a vision-based control system is reported, coupling active learning and uncertainty awareness with a foundation model to continually learn to build a specific part better. The resulting framework is called Iterative Learning, as it improves performance by learning from its own errors during repeated build cycles of the same part. The iterative learning approach is shown to enable robust error detection and correction while being more space, time and computationally efficient compared to a naive fine-tuning approach. This provides a path showing how foundation models may be adapted to enhance reliability across a wider range of additive manufacturing processes.",
  },
  {
    id: "pinn", file: "pinns_in_am.pdf", img: "assets/p2.jpg", year: 2022,
    title: "Physics-informed neural networks in additive manufacturing",
    authors: "<u>Christos Margadji</u>, Andrew Davison, Paul Hooper",
    links: [["PDF", "assets/papers/Physics_informed_Neural_Networks_in_Additive_Manufacturing.pdf"]],
    abstract: "Laser Powder Bed Fusion is revolutionising the space and defence industries. However, its multi-physics and non-deterministic nature often render the process unstable, leading to inconsistencies in the quality of manufactured parts. Computer vision and Machine Learning can provide in-situ monitoring for flaw detection, but real-time flaw localisation remains intractable. The industry is shifting towards digital twins, that should enable further understanding of the system's dynamics for physics-informed decisions. One of the main pillars of DT are mechanistic models, frequently expressed by partial differential equations (PDE) and traditionally solved using finite methods. This forms a bottleneck: Given the fractal resolutions needed for multi-physics LPBF modelling, prohibitive solving times are required. In this report, a parameterised Physics-informed Neural Network (PINN) is trained without any data and in a self-supervised manner to approximate the heat diffusion PDE in the context of an LPBF setup. During inference it can instantly predict thermal profiles (3D structure) and steady-state melt pool characteristics (length, width, depth, area, volume) for any combination of laser focus, power and velocity. Other use cases are also discussed. The model takes into consideration the non-linear thermal-dependent properties of the assumed material, that being 316L stainless-steel. Its reliability is verified by comparing its outputs with theoretical ground-truth data.",
  },
  {
    id: "nano", file: "nanoparticle_emissions.pdf", img: "assets/p3.jpg", year: 2021,
    title: "Characterising nanoparticle emissions released from 3D printing",
    authors: "<u>Christos Margadji</u>, Omid Doustdar, Jose Herreros",
    links: [],
    abstract: "Molten material used for heat-assisted material extrusion undergoes thermal decomposition, in the process releasing airborne particles that may be toxic for humans. We evaluate the particle number concentrations formed within the build chamber during printing with various materials, using a scanning mobility particle sizer and a custom-made isokinetic sampling probe. The effect of multi-material printing has also been investigated, while also assessing the effectiveness of the proposed particle mitigation solution. The thermal profile of the selected materials was also obtained using a TGA. The results indicate that while specific materials are widely regarded as dangerous to work with, there are other less known, yet more volatile, that can cause up to six times higher particle concentrations. It is also evident that while Mono-Extrusion print emissions reach their peak during the warm-up phase, Dual-Extrusion prints release emissions at a steady-state magnitude near that very same peak throughout the whole print. The filter was found to be effective; however, the ventilation of the system inadequate. In general, the study suggests that more research should be put into the emissions of all available materials before reaching the public and that more intense abatement methods should be implemented.",
  }
];

const LINKS = {
  twitter:  { name: 'Twitter',        url: 'https://twitter.com/MargadjiC', art: 'x' },
  linkedin: { name: 'LinkedIn',       url: 'https://www.linkedin.com/in/christos-margadji/', art: 'linkedin' },
  scholar:  { name: 'Google Scholar', url: 'https://scholar.google.com/citations?user=Azdyvj0AAAAJ&hl=en', art: 'scholar' },
  github:   { name: 'GitHub',         url: 'https://github.com/cemag1', art: 'github' },
  imdb:     { name: 'IMDb',           url: 'https://www.imdb.com/name/nm8522795/', art: 'imdb' },
  // `img` instead of `art`: the Matta app's own icon (from /Applications/Matta.app, shaped to the macOS icon grid)
  matta:    { name: 'Matta',          url: 'https://matta.ai', img: 'assets/dock/matta.webp' },
};

const ABOUT_HTML = `
  <p><b>Christos Margadji</b><br>
  AI Scientist, <a href="https://matta.ai" target="_blank" rel="noopener">Matta</a><br>
  PhD Researcher, <a href="https://www.sebastianpattinson.com" target="_blank" rel="noopener">Computer-aided Manufacturing Group</a><br>
  University of Cambridge, <a href="https://www.eng.cam.ac.uk" target="_blank" rel="noopener">Department of Engineering</a><br>
  Division E, <a href="https://www.ifm.eng.cam.ac.uk" target="_blank" rel="noopener">Institute for Manufacturing (IfM)</a><br>
  email: cm2161(at)cam(dot)ac(dot)uk</p>
  <p>I am a PhD Researcher with the Computer-aided Manufacturing (CAM) lab of the University of Cambridge, supervised by Dr. Sebastian Pattinson.
  Prior to joining the lab, I obtained an MSc in Artificial Intelligence from Imperial College London, Department of Computing, supervised by Pr. Andrew Davison.
  I also obtained my BEng in Mechanical Engineering from the University of Birmingham.</p>
  <p>Alongside my PhD I work as an AI Scientist at Matta. Before that, I co-founded siliXon and served as its CTO from February 2025 to April 2026.</p>
  <p>My research interest lies in applying <i>artificial intelligence for real world problems</i>, in industrial robots for manufacturing, physics modeling and beyond.</p>
  <p>I have friends in industry through a number of internships, including one with the Materials Science Division of Lawrence Livermore National Laboratory (LLNL) in California, USA,
  and one with the Security Division of IBM in London, UK.</p>
  <p>I was the recipient of scholarships from the Engineering and Physical Sciences Research Council (EPSRC) as well as the Cyprus State Scholarship Foundation.</p>`;

/* Work. `now` and `past` feed the neofetch lines on both versions; each past role with
   a `file` also gets its own text file on the desktop (and in the phone's ls). */
const WORK = {
  now: { org: 'Matta', role: 'AI Scientist', url: 'https://matta.ai' },
  past: [
    {
      id: 'silixon', org: 'siliXon', role: 'Co-founder & CTO', years: 'Feb 2025 – Apr 2026', note: 'exited', file: 'siliXon.txt',
      html: `
  <h2>siliXon</h2>
  <div class="meta">Co-founder &amp; CTO · Feb 2025 – Apr 2026 · exited</div>
  <p>I co-founded siliXon and led its technology as CTO from February 2025 to April 2026.
  I took the company from zero to one and prepared it for an incoming $1.5M investment.</p>`,
    },
  ],
};

/* Countries Christos has visited, for the Maps app and the terminal's `map` command:
   [name, two-letter country code (for the flag), optional list of regions visited].
   Names must match the map's names (see assets/world.js); a few tiny countries without
   an outline are drawn as dots. */
const VISITED = [
  ['Austria', 'AT'],
  ['China', 'CN'],
  ['Cyprus', 'CY'],
  ['Denmark', 'DK'],
  ['France', 'FR'],
  ['Germany', 'DE'],
  ['Greece', 'GR'],
  ['Iceland', 'IS'],
  ['Italy', 'IT'],
  ['Netherlands', 'NL'],
  ['Portugal', 'PT'],
  ['Spain', 'ES'],
  ['United Kingdom', 'GB'],
  ['United States', 'US', ['California', 'Illinois', 'Massachusetts', 'New Jersey', 'Pennsylvania', 'Tennessee', 'Texas']],
];
// Places called home: marked with a house in Maps and in the terminal's `map` list.
const HOME_COUNTRIES = ['Cyprus', 'United Kingdom'];
