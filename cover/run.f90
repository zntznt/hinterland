program run
 implicit none
 real a(50),out(500)
 integer stat
 open(10,file='cover/raw/in.bin',access='stream',form='unformatted',status='old')
 open(11,file='cover/raw/out.bin',access='stream',form='unformatted',status='replace')
 do
  read(10,iostat=stat) a
  if (stat<0) exit
  if (stat/=0) error stop
  out=0
  call biome4(a,out)
  write(11) out(1)
 end do
 close(11)
end program
