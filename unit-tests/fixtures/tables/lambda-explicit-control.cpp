#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
struct Row{int n;};
int main(){vector<Row> a={{2},{1}};stable_sort(a.begin(),a.end(),[](const Row& x,const Row& y)->bool{return x.n<y.n;});cout<<a[0].n;return 0;}
