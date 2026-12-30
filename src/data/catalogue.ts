export type Recipe = [key: string, name: string, family: string, minutes: number, cost: number, season: '' | 'ete' | 'hiver', ingredients: string, steps: string];
// Recettes pour 2 personnes. Coûts indicatifs par personne (centimes), pas des prix Leclerc.
// [clé, nom, famille, minutes, coût, saison, ingrédients, préparation]
const catalogue: Recipe[] = [
['dahl','Dahl de lentilles corail et riz','légumineuse',25,150,'','150 g lentilles corail|120 g riz|1 oignon|200 g tomates concassées|20 cl lait de coco|curry','Revenir l’oignon et le curry, ajouter lentilles, tomates, lait de coco et un verre d’eau. Cuire 15 min. Servir avec le riz.'],
['omelette','Omelette aux légumes et pain complet','œuf',15,140,'','5 œufs|1 courgette|1 oignon|100 g pain complet|salade verte','Poêler les légumes, verser les œufs battus. Servir avec salade et pain.'],
['saumon','Saumon, brocoli et semoule','poisson',20,380,'','250 g pavés de saumon|300 g brocoli|120 g semoule|1 citron','Cuire le brocoli à la vapeur, poêler le saumon, gonfler la semoule.'],
['poulet','Poulet, poivrons et riz','viande',25,260,'ete','250 g blanc de poulet|2 poivrons|1 oignon|120 g riz','Saisir le poulet, ajouter les légumes 10 min. Servir avec le riz.'],
['pates-thon','Pâtes complètes au thon et tomate','poisson',20,170,'','180 g pâtes complètes|140 g thon au naturel|300 g tomates concassées|1 oignon|salade verte','Préparer la sauce pendant la cuisson des pâtes.'],
['chili','Chili de haricots rouges','légumineuse',30,160,'hiver','250 g haricots rouges cuits|300 g tomates concassées|1 oignon|1 poivron|120 g riz|cumin','Mijoter 20 min. Servir avec le riz.'],
['soupe','Soupe de légumes, œufs durs et tartines','œuf',30,130,'hiver','3 carottes|2 poireaux|2 pommes de terre|4 œufs|100 g pain complet','Cuire les légumes 20 min et mixer. Servir avec œufs durs et pain.'],
['salade-pois','Salade de pois chiches, feta et crudités','légumineuse',15,180,'ete','250 g pois chiches cuits|1 concombre|3 tomates|100 g feta|100 g pain complet','Couper, mélanger, assaisonner.'],
['wok','Wok de tofu, légumes et nouilles','végétarien',20,220,'','200 g tofu|400 g légumes pour wok|150 g nouilles|sauce soja','Dorer le tofu, ajouter légumes puis nouilles cuites.'],
['dinde','Émincé de dinde, champignons et pâtes','viande',25,250,'','250 g escalope de dinde|250 g champignons|10 cl crème légère|180 g pâtes','Saisir la dinde et les champignons, lier à la crème.'],
['cabillaud','Cabillaud, carottes et pommes de terre','poisson',30,330,'hiver','250 g cabillaud|3 carottes|400 g pommes de terre|1 citron','Cuire les légumes, puis le poisson 8 min à la poêle.'],
['ratatouille','Ratatouille et œufs au plat','œuf',30,170,'ete','1 aubergine|2 courgettes|3 tomates|1 oignon|4 œufs|100 g pain complet','Mijoter les légumes 20 min, cuire les œufs.'],
['gratin','Gratin de chou-fleur et jambon','viande',30,210,'hiver','1 chou-fleur|150 g jambon|25 cl lait|20 g farine|60 g emmental râpé','Cuire le chou-fleur, napper de béchamel et gratiner.'],
['risotto','Riz crémeux aux petits pois','végétarien',25,160,'','160 g riz rond|250 g petits pois|1 oignon|40 g parmesan|1 cube bouillon','Cuire le riz avec le bouillon en remuant, ajouter les petits pois.']];
export default catalogue;
