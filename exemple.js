/* Histoire d'exemple, au format .wall. Originale, sans lien avec un jeu existant. */
window.FIL_EXEMPLE = `perso nora "Nora" couleur corail
perso idriss "Idriss" couleur sarcelle

=== rame.reveil
@debut
#@ 0,0 Le réveil
"C'est le silence qui réveille Nora."
"Plus de moteur, plus d'annonces. Juste la rame vide, et la moitié des néons éteints."
nora "Non. Non, non, non."
"Derrière la vitre, pas de quai. Des rails, des trains alignés dans le noir. Le dépôt."
"Son téléphone affiche 1 h 52 et trois pour cent de batterie. Sur le siège d'en face, quelqu'un a oublié un carnet rouge."
choix
    * "Prendre le carnet"
        jalon rame.carnet
        "La couverture est encore tiède. Elle le glisse dans sa poche."
        va rame.lumiere
    * "Laisser le carnet où il est"
        "Ce n'est pas à elle. Elle se lève et remonte son col."
        va rame.lumiere
    * "Appeler à l'aide"
        va rame.appel

=== rame.appel
#@ 0,0 L'appel
"Une sonnerie. Deux. Une voix enregistrée la remercie de patienter."
"L'écran devient noir."
nora "Merci à toi aussi."
va rame.lumiere

=== rame.lumiere
#@ 0,0 La lumière au bout du train
# @bruit sifflement commence faible "fiuu…"
"Tout au bout de la rame, une lumière se balance. Quelqu'un siffle un air lent, un peu faux."
bulles 20s
    * gris "C'est sûrement quelqu'un qui travaille"
        emotion confidence +0.1
        "On ne siffle pas quand on a de mauvaises intentions. Enfin, elle croit."
    * rose "Personne ne sait que je suis ici"
        emotion confidence -0.1
        "Elle calcule qui remarquerait son absence. Le calcul est trop court."
    * bleu "Aller vers la lumière"
        va rame.rencontre
    * rouge "Se cacher"
        va rame.cachette
"La lumière avance, wagon après wagon. Elle n'a pas bougé quand elle arrive à sa hauteur."
va rame.rencontre

=== rame.cachette
#@ 0,0 La cachette
"Elle se tasse entre deux rangées de sièges. Les pas approchent."
# @bruit sifflement change fort "fiuu…"
"Tout près."
# @bruit sifflement arret
"Le sifflement s'arrête."
idriss "Je vois vos chaussures."
choix
    * "Sortir, et en rire"
        nora "Elles ont toujours été trop voyantes."
        va rame.rencontre
    * "Courir"
        va rame.fuite

=== rame.fuite
#@ 0,0 Fin : la fuite
"Une porte, un couloir, une grille mal fermée. L'air froid de la rue, d'un coup."
# @bruit sifflement commence faible "fiuu…"
"Loin derrière elle, le sifflement reprend. Le même air, qui s'arrête au même endroit."
# @bruit sifflement arret
"Elle ne saura jamais comment il finit."
fin

=== rame.rencontre
#@ 0,0 La rencontre
# @bruit sifflement arret
"Un homme en gilet orange, une lampe dans une main, un balai dans l'autre."
idriss "La dernière fois, c'était un monsieur avec un canard. Il mordait."
nora "Le canard ?"
idriss "Le monsieur."
"Il s'appelle Idriss. Il nettoie, il ferme, et il raccompagne les endormis."
si rame.carnet
    "Son regard tombe sur la poche de Nora, d'où dépasse un coin rouge. Son sourire s'en va."
    idriss "Où est-ce que vous avez trouvé ça ?"
    va rame.carnet_trouve
sinon
    idriss "Vous n'auriez pas vu un carnet ? Un rouge. Je le cherche depuis le terminus."
    va rame.carnet_cherche

=== rame.carnet_trouve
#@ 0,0 Le carnet dans la poche
choix
    * "Le lui rendre"
        nora "Sur un siège. Je ne l'ai pas ouvert."
        va rame.deux_sorties
    * "Demander ce qu'il contient"
        va rame.les_airs
    * "Prétendre qu'il est à elle"
        nora "Dans une papeterie. Pourquoi ?"
        va rame.mensonge

=== rame.carnet_cherche
#@ 0,0 Le carnet cherché
choix
    * "Le guider jusqu'au siège"
        "Elle refait le chemin en sens inverse. Le carnet n'a pas bougé. Il le prend comme on ramasse un oiseau."
        va rame.les_airs
    * "Dire qu'elle n'a rien vu"
        nora "Non. Désolée."
        va rame.mensonge

=== rame.les_airs
#@ 0,0 Les airs d'Idriss
nora "Qu'est-ce qu'il y a dedans ?"
idriss "Des airs. Un par nuit, depuis six ans. Je les siffle pour ne pas les perdre, et je les écris au cas où."
nora "Et celui de tout à l'heure ?"
idriss "Celui-là n'a pas encore de fin."
jalon rame.sait_pour_les_airs
va rame.deux_sorties

=== rame.deux_sorties
#@ 0,0 Deux sorties
"Il range le carnet contre lui et lève sa lampe vers le fond du dépôt."
idriss "Il y a la porte de service, à trois minutes. Ou bien vous attendez le premier train, à 4 h 40. Moi, je préfère le premier train."
choix
    * "Prendre la porte de service"
        va rame.fin_porte
    * "Attendre le premier train"
        va rame.fin_aube
    * "Lui siffler une fin pour son air" si rame.sait_pour_les_airs
        va rame.fin_air

=== rame.mensonge
#@ 0,0 Le mensonge
idriss "D'accord."
"Il n'insiste pas. C'est presque pire. Il la conduit jusqu'à la grille et lui tient la lampe pour les marches."
si rame.carnet
    "Dans le bus de nuit, Nora ouvre le carnet. Sur la première page, une écriture appliquée : « Si vous trouvez ceci, sifflez. »"
    fin
sinon
    "Le lendemain, une affichette est scotchée dans la rame : « Perdu, carnet rouge. Valeur : six ans. »"
    fin

=== rame.fin_porte
#@ 0,0 Fin : la porte
"Trois minutes plus tard, elle est dehors. La porte se referme sans bruit."
"Elle rentre à pied. Au deuxième carrefour, elle s'aperçoit qu'elle siffle."
fin

=== rame.fin_aube
#@ 0,0 Fin : le premier train
"Ils s'assoient sur le marchepied et partagent une clémentine."
"À 4 h 38, les néons s'allument rang après rang, jusqu'au bout du dépôt. On dirait une ville qui ouvre les yeux."
idriss "Voilà. C'est pour ça que je reste."
fin

=== rame.fin_air
#@ 0,0 Fin : l'air
"Elle hésite, puis siffle. Quatre notes, pas très justes."
"Idriss ne dit rien. Il ouvre le carnet, il écrit. Puis il reprend tout depuis le début, et cette fois l'air va jusqu'au bout."
idriss "Il me faut un titre."
nora "La dernière rame ?"
idriss "Non. La première."
fin
`;
