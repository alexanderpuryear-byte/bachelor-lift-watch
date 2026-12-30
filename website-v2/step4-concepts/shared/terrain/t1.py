import b,c as C;from scene import *
def dbg(im,cm,p):
    im=im[...,::-1].copy()
    for k,v in C.lifts2d(cm).items():cv2.polylines(im,[np.int32(np.array(v)*[im.shape[1],im.shape[0]])],False,(126,183,54),2,cv2.LINE_AA)
    cv2.imwrite(p,im)
if __name__=="__main__":
  cm=cam(18,8300,3750,-6,46,1600,900,.5);i,h,d,_=C.render(cm,'cd',dens=.8);dbg(C.save(i,'out/a.png',1600),cm,'out/t1.jpg')
if __name__=="__main__":
  cm=cam(28,8300,3900,-8,44,2400,1350,.5);i,h,d=b.poster(cm);dbg(C.save(i,'out/a.png',1600),cm,'out/t2.jpg')
