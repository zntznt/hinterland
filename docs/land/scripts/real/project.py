# the QGIS project: height tint, hill shading over it, names. Run with QGIS's own python
import sys
from qgis.core import *
from qgis.PyQt.QtGui import QColor, QPainter, QFont
Q = sys.argv[1]; app = QgsApplication([], False); app.initQgis(); P = QgsProject.instance()
crs = QgsCoordinateReferenceSystem.fromWkt('LOCAL_CS["Side by side, metres",UNIT["metre",1]]'); P.setCrs(crs)
ramp = [(-6000,(70,110,150)),(-2000,(95,145,180)),(-200,(130,180,205)),(-1,(185,215,225)),(0,(120,160,110)),(150,(165,190,130)),(400,(215,215,160)),(900,(215,190,135)),(1700,(185,150,115)),(2700,(175,160,155)),(3800,(245,245,248)),(9000,(255,255,255))]
h = QgsRasterLayer(Q+'/all.vrt', 'Height (m)'); f = QgsColorRampShader(-6000, 9000); f.setColorRampType(QgsColorRampShader.Interpolated); f.setColorRampItemList([QgsColorRampShader.ColorRampItem(v, QColor(*c), f'{v} m') for v, c in ramp])
s = QgsRasterShader(); s.setRasterShaderFunction(f); h.setRenderer(QgsSingleBandPseudoColorRenderer(h.dataProvider(), 1, s))
d = QgsRasterLayer(Q+'/all.vrt', 'Hill shading'); r = QgsHillshadeRenderer(d.dataProvider(), 1, 315, 45); r.setZFactor(7); r.setMultiDirectional(True); d.setRenderer(r); d.setBlendMode(QPainter.CompositionMode_Multiply); d.setOpacity(.75)
n = QgsVectorLayer(Q+'/names.geojson', 'Names'); t = QgsTextFormat(); t.setSize(11); t.setFont(QFont('Helvetica')); b = QgsTextBufferSettings(); b.setEnabled(True); b.setSize(1); t.setBuffer(b)
l = QgsPalLayerSettings(); l.fieldName = 'name'; l.placement = Qgis.LabelPlacement.OverPoint; s2 = l.pointSettings(); s2.setQuadrant(Qgis.LabelQuadrantPosition.BelowRight); l.setPointSettings(s2); l.setFormat(t); n.setLabeling(QgsVectorLayerSimpleLabeling(l)); n.setLabelsEnabled(True); n.renderer().symbol().setOpacity(0)
for a in (h, d, n): a.setCrs(crs); assert a.isValid(), a.name(); P.addMapLayer(a)
P.viewSettings().setDefaultViewExtent(QgsReferencedRectangle(h.extent(), crs)); print('saved', P.write(Q+'/real-and-mine.qgz'))
m = QgsMapSettings(); m.setLayers([n, d, h]); m.setDestinationCrs(crs); m.setExtent(h.extent()); from qgis.PyQt.QtCore import QSize; m.setOutputSize(QSize(2000, 1610)); j = QgsMapRendererSequentialJob(m); j.start(); j.waitForFinished(); j.renderedImage().save(sys.argv[2])
